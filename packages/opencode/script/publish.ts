#!/usr/bin/env bun
import { $ } from "bun"
import fs from "node:fs"
import pkg from "../package.json"
import { Script } from "@opencode-ai/script"
import { fileURLToPath } from "url"

const dir = fileURLToPath(new URL("..", import.meta.url))
process.chdir(dir)

const { binaries } = await import("./build.ts")
{
  const platform = process.platform === "win32" ? "windows" : process.platform
  const name = `${pkg.name}-${platform}-${process.arch}`
  const bin = process.platform === "win32" ? "opencode.exe" : "opencode"
  console.log(`smoke test: running dist/${name}/bin/${bin} --version`)
  await $`./dist/${name}/bin/${bin} --version`
}

await $`mkdir -p ./dist/${pkg.name}`
fs.cpSync("./bin", `./dist/${pkg.name}/bin`, { recursive: true });
fs.cpSync("./script/postinstall.mjs", `./dist/${pkg.name}/postinstall.mjs`);

await Bun.file(`./dist/${pkg.name}/package.json`).write(
  JSON.stringify(
    {
      name: pkg.name,
      bin: {
        "xcode": "./bin/xcode",
      },
      scripts: {
        postinstall: "bun ./postinstall.mjs || node ./postinstall.mjs",
      },
      version: Script.version,
      optionalDependencies: binaries,
    },
    null,
    2,
  ),
)

const tags = [Script.channel]

const tasks = Object.entries(binaries).map(async ([name]) => {
  if (process.platform !== "win32") {
    await $`chmod -R 755 .`.cwd(`./dist/${name}`)
  }
  await $`bun pm pack`.cwd(`./dist/${name}`)
  for (const tag of tags) {
    const otp = process.env.NPM_OTP ? `--otp=${process.env.NPM_OTP}` : ""
    await $`npm publish *.tgz --access public --tag ${tag} ${otp}`.cwd(`./dist/${name}`)
  }
})
await Promise.all(tasks)
for (const tag of tags) {
  const otp = process.env.NPM_OTP ? `--otp=${process.env.NPM_OTP}` : ""
  await $`cd ./dist/${pkg.name} && bun pm pack && npm publish *.tgz --access public --tag ${tag} ${otp}`
}

if (!Script.preview) {
  // Create archives for GitHub release
  for (const key of Object.keys(binaries)) {
    if (key.includes("linux")) {
      await $`tar -czf ../../${key}.tar.gz *`.cwd(`dist/${key}/bin`)
    } else {
      await $`zip -r ../../${key}.zip *`.cwd(`dist/${key}/bin`)
    }
  }

  const image = "ghcr.io/anomalyco/opencode"
  const platforms = "linux/amd64,linux/arm64"
  const tags = [`${image}:${Script.version}`, `${image}:latest`]
  const tagFlags = tags.flatMap((t) => ["-t", t])
  await $`docker buildx build --platform ${platforms} ${tagFlags} --push .`
}
