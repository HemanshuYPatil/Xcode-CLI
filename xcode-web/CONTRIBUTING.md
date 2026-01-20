# Contributing to Xcode

First off, thank you for considering contributing to Xcode! It's people like you that make the open-source community such an amazing place to learn, inspire, and create.

We welcome contributions of all kinds: bug fixes, feature implementations, documentation improvements, and more.

## 🗺️ Contribution Workflow

Here is a high-level overview of our contribution process:

```mermaid
graph LR
    A[Fork Repository] --> B[Clone Locally]
    B --> C[Create Branch]
    C --> D[Make Changes]
    D --> E[Run Tests]
    E --> F[Push to Fork]
    F --> G[Open Pull Request]
    G --> H[Code Review]
    H --> I[Merge]
```

## 🛠️ Development Setup

To get Xcode running locally for development:

1.  **Fork the repository** on GitHub.
2.  **Clone your fork**:
    ```bash
    git clone https://github.com/YOUR_USERNAME/xcode.git
    cd xcode
    ```
3.  **Install dependencies**:
    ```bash
    npm install
    # or
    bun install
    ```
4.  **Run the development build**:
    ```bash
    npm run dev
    ```

## 📏 Coding Standards

To ensure Xcode remains high-quality and maintainable, please adhere to the following:

*   **TypeScript**: We use strict TypeScript. No `any` types unless absolutely necessary.
*   **Formatting**: We use Prettier. Please run `npm run format` before committing.
*   **Linting**: Ensure `npm run lint` passes without errors.
*   **Commits**: Use semantic commit messages (e.g., `feat: add gemini support`, `fix: terminal color output`).

## 🧪 Testing

Before submitting a Pull Request, please ensure all tests pass.

```bash
npm run test
```

If you are adding a new feature, please include unit tests covering the new functionality.

## 🐛 Reporting Bugs

If you find a bug in Xcode, please create an issue on GitHub. Include:
1.  Your operating system.
2.  Xcode version (`xcode --version`).
3.  Steps to reproduce the error.
4.  Expected vs. actual behavior.

## 📜 License

By contributing, you agree that your contributions will be licensed under the MIT License of the project.

---

Thank you for helping make Xcode better for everyone!
