# Xcode

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-0.1.0-green.svg)
![Status](https://img.shields.io/badge/status-beta-orange.svg)

> **The open source AI coding agent.** 
> Native terminal integration. Model agnostic. Privacy first.

Xcode is a cutting-edge AI coding assistant that lives in your terminal. It bridges the gap between natural language intent and complex code execution, allowing you to connect any model from any provider (Claude, GPT, Gemini, and local models) to streamline your development workflow.

---

## 🧠 System Architecture

Understanding how Xcode processes your commands:

```mermaid
graph TD
    A[User Terminal] -->|Command/Prompt| B(Xcode CLI Core)
    B --> C{Model Router}
    
    C -->|API| D[OpenAI GPT-4]
    C -->|API| E[Anthropic Claude]
    C -->|API| F[Google Gemini]
    C -->|Local| G[Ollama / Local LLM]
    
    D & E & F & G --> H[Context Engine]
    
    H -->|Read| I[(File System)]
    H -->|Analysis| B
    
    B -->|Action| J[Write Code / Execute]
    B -->|Output| A
```

## 🚀 Installation

Install Xcode globally on your system using your preferred package manager.

### macOS / Linux (Homebrew)
The recommended way for macOS users.
```bash
brew install anomalyco/tap/xcode
```

### Node.js (NPM)
Universal installation for Node environments.
```bash
npm install -g xcode-ai
```

### Bun
Fast installation for Bun users.
```bash
bun add -g xcode-ai
```

### Universal Script (cURL)
Direct installation script for bash/zsh.
```bash
curl -fsSL https://xcode.ai/install | bash
```

---

## ⚙️ Setup & Configuration

After installation, you need to initialize Xcode to set up your local environment and configure your preferred AI models.

1.  **Verify Installation**
    Ensure the binary is in your PATH.
    ```bash
    xcode --version
    ```

2.  **Initialize Configuration**
    This interactive command will guide you through creating your `~/.xcode/config.json` file.
    ```bash
    xcode init
    ```

3.  **Connect Models**
    You will be prompted to enter API keys for the providers you wish to use.
    *   **OpenAI API Key**: For GPT-4o / GPT-3.5
    *   **Anthropic Key**: For Claude 3.5 Sonnet
    *   **Gemini Key**: For Gemini Pro
    *   *Local Models*: Xcode detects running Ollama instances automatically.

---

## 💻 Usage

Xcode is designed to be intuitive. Here are common workflows:

### Interactive Mode
Start a conversational session with full context awareness of your current directory.
```bash
xcode start
```

### Quick Commands
Execute single-shot instructions without entering interactive mode.

**Generate a Component:**
```bash
xcode generate "A React navbar component with responsive mobile menu using Tailwind CSS"
```

**Refactor Code:**
```bash
xcode refactor src/utils.ts --instruction "Convert to TypeScript and add error handling"
```

**Explain Code:**
```bash
xcode explain lib/core.rs
```

---

## 🤝 Contributing

We believe in the power of open source. Xcode is built by developers, for developers.

If you're interested in adding support for new models, improving the context engine, or fixing bugs, please read our [Contributing Guide](CONTRIBUTING.md).

**Quick contribution steps:**
1.  Fork the repo.
2.  Clone your fork.
3.  `npm install` dependencies.
4.  Submit a Pull Request.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
