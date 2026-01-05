# GenReader
[中文文档](README_zh.md)

**GenReader** is a Chrome Extension that integrates AI capabilities directly into your browser to help you read, analyze, and understand web content effortlessly.
![GenReader Demo](docs/demo.png)
## ✨ Core Features

*   **📝 Smart Text Context**: Select any text on a webpage to trigger a floating toolbar. Instantly **Explain**, **Polish**, or **Translate** content.
*   **👁️ Visual Analysis**: Hover over any image on a website to see an **"Explain Image"** button, or upload screenshots directly to the chat.
*   **🤖 Non-intrusive Sidebar**: A clean, resizable chat interface (built with Shadow DOM) that never conflicts with website styles.
*   **⚙️ BYOK**: Bring Your Own Key. Fully configurable API Endpoint, Key, and Model (supports OpenAI/GPT-4o).

## 📥 How to Install

Since this extension is in development, you need to load it manually into Chrome or Edge.

1.  **Download the Source Code**: Clone this repository or download the ZIP file and extract it to a folder.
2.  **Open Extensions Page**:
    *   In Chrome, navigate to `chrome://extensions/`.
    *   Or go to **Menu** (⋮) > **Extensions** > **Manage Extensions**.
3.  **Enable Developer Mode**: Toggle the switch in the top-right corner of the page.
4.  **Load Extension**:
    *   Click the **"Load unpacked"** button.
    *   Select the folder where you saved the project files.

## 🛠️ Configuration

Before using GenReader, you must set up your API key:

1.  Click the **Extension Icon** (puzzle piece) in your browser toolbar.
2.  Right-click on **GenReader** and select **Options**.
3.  Enter your **API Key** (e.g., OpenAI Key) and preferred **Model** (e.g., `gpt-4o`).
4.  Click **Save Configuration**.

## 🚀 Usage

*   **Text**: Highlight text on any page to see the toolbar.
*   **Images**: Hover over images to analyze them.
*   **Chat**: Click the floating blue ball (bottom-right) to open the sidebar.