# SPF VibeCode

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/pacb9148/spfcode/blob/main/LICENSE.txt)
[![GitHub repo](https://img.shields.io/badge/GitHub-spfcode-blue.svg)](https://github.com/pacb9148/spfcode)

## The Repository

**SPF VibeCode** is a custom distribution of [Code - OSS](https://github.com/microsoft/vscode), the open-source base of Visual Studio Code, developed by [SP Factory](https://github.com/pacb9148). It includes SPF-specific branding, tooling extensions, and workflow integrations.

This source code is available under the [MIT license](LICENSE.txt).

## What is SPF VibeCode?

SPF VibeCode is a VS Code-based editor tailored for SPF Factory's development workflows. It ships with:

- **SPF Tools extension** — integrated panel for factory and deploy workflows
- **Custom branding** — SPF VibeCode identity (icons, colors, naming)
- **Default install path** — installs to `spfcode` on Windows
- Built on top of the latest VS Code open-source release

## Building from Source

### Prerequisites

- [Git](https://git-scm.com)
- [Node.js](https://nodejs.org) (see `.nvmrc` for version)
- [npm](https://npmjs.com)

### Steps

```bash
git clone https://github.com/pacb9148/spfcode.git
cd spfcode
npm install
NODE_OPTIONS="--max-old-space-size=8192" npx gulp compile
```

To run the editor in development mode:

```bash
./scripts/code.sh       # Linux/macOS
.\scripts\code.bat      # Windows
```

## SPF Tools Extension

Located in `extensions/spf-tools/`, this extension provides:

- **Factory Panel** — SPF Factory workflow integration
- **Deploy Panel** — deployment management interface

## Contributing

1. Fork this repository
2. Create your feature branch (`git checkout -b feature/my-change`)
3. Commit your changes
4. Push and open a Pull Request

Issues and feature requests: [github.com/pacb9148/spfcode/issues](https://github.com/pacb9148/spfcode/issues)

## Upstream

SPF VibeCode is based on [microsoft/vscode](https://github.com/microsoft/vscode). Upstream changes are periodically merged into this fork.

## License

Copyright (c) SP Factory. All rights reserved.

Licensed under the [MIT](LICENSE.txt) license.
