# Anticloc

Instant code, comment, and blank line statistics for any Git repository, archive, or local folder.

Point Anticloc at a public repository on GitHub, GitLab, or Bitbucket, upload a local archive, or select an entire folder from your device. Get a clear breakdown of what's inside. Explore the interactive file tree, drill into folders, include or exclude specific paths, and filter by programming language to see how your codebase is distributed.

**All code analysis happens directly in your browser (client-side).** Remote repositories are downloaded before being analyzed, while local archives and folders are read directly from your device. Your code is never uploaded to a server for analysis.

## ✨ Features

- **📦 Multiple Input Methods:** Scan public Git repositories (GitHub, GitLab, Bitbucket), upload local archives (`.zip`, `.tar`, `.tar.gz`, `.tgz`, `.gz`), or select entire local folders.
- **⚡ Client-Side Analysis:** All code analysis runs directly in your browser. Remote repositories are downloaded first, while local files are read directly from your device.
- **🌳 Interactive File Tree:** Navigate through your repository hierarchy, drill down into folders, and toggle specific paths on or off dynamically.
- **🎨 Granular Language Filtering:** Break down code metrics by programming language with instant toggle selectors and distribution bars.
- **🖱️ Drag & Drop Support:** Drop archives or folders directly into the application to start analyzing.

## 🚀 Getting Started

Follow these instructions to get a local copy up and running for development and testing.

### Prerequisites

Make sure you have Node.js (version 18 or higher) and npm installed on your machine.

### Installation

1. **Clone the repository:**

```bash
git clone https://github.com/ladiclock/anticloc.git
cd anticloc
```

2. **Install dependencies:**

```bash
npm install
```

3. **Run the development server:**

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

## 🤝 Contributing

Contributions are always welcome! Feel free to open an issue or submit a pull request if you want to add support for new languages, improve performance, or refine the UI.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/amazing-feature`)
3. Commit your Changes (`git commit -m 'Add an amazing feature'`)
4. Push to the Branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

Distributed under the **MIT License**. See [LICENSE](LICENSE) for more information.
