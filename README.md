# Google Keep Importer for Joplin

A Joplin plugin that imports your notes from Google Keep into Joplin.

## Features

-   ✅ Import all your Google Keep notes to Joplin
-   ✅ Preserve note content (text and checklists)
-   ✅ Convert Keep labels to Joplin tags
-   ✅ Preserve note colors as metadata
-   ✅ Handle pinned notes
-   ✅ Option to include/exclude archived and trashed notes
-   ✅ Create dedicated "Google Keep Import" notebook
-   ✅ Real-time progress tracking with detailed status
-   ✅ User-friendly dialog interface with file browser
-   ✅ Error reporting and completion summaries

## Installation

1. Download the latest `.jpl` file from the `publish` folder
2. In Joplin, go to **Tools → Options → Plugins**
3. Click **Install plugin** and select the `.jpl` file
4. Restart Joplin

## Usage

### Step 1: Export from Google Keep

1. Go to [Google Takeout](https://takeout.google.com)
2. Select only **"Keep"** from the list of services
3. Choose your preferred format (JSON is required)
4. Download and extract the archive
5. Locate the **"Keep"** folder inside the extracted files

### Step 2: Import to Joplin

1. In Joplin, go to **Tools → Import from Google Keep**
2. Click **"Browse Folder"** to select your Keep folder using the native file browser
3. The plugin will automatically scan and display the JSON files found
4. Configure import options in the dialog:
    - **Create "Google Keep Import" notebook**: Groups all imported notes in a dedicated folder
    - **Convert Keep labels to Joplin tags**: Preserves your labeling system
    - **Add color information**: Adds color metadata to notes
    - **Include archived notes**: Import notes you've archived
    - **Include trashed notes**: Import deleted notes
5. Click **"Start Import"** to begin the process
6. Watch the **real-time progress dialog** showing:
    - Progress bar with percentage completion
    - Current file being processed
    - Success and error counts
    - Detailed status updates
7. The dialog stays open until you choose to close it
8. A completion summary shows total imported notes and any errors

## Plugin Configuration

The plugin adds a **"Google Keep Importer"** section in Joplin's settings (**Tools → Options → Google Keep Importer**) where you can:

-   **View and change the folder path**: Set your default Google Keep export folder
-   **Adjust default import options**: Configure which options are selected by default
-   **Browse for folders**: Use the native directory picker for easy folder selection

These settings are automatically saved and used as defaults for future imports, making repeated imports more convenient.## Import Details

### What gets imported:

-   **Text notes**: Full content preserved
-   **List notes**: Converted to markdown checklists
-   **Labels**: Converted to Joplin tags (if enabled)
-   **Colors**: Added as metadata comments (if enabled)
-   **Pinned status**: Added as metadata
-   **Creation/modification dates**: Preserved when available

### File structure expected:

```
Keep/
├── My Note.json
├── Shopping List.json
├── Ideas.json
└── ... (other .json files)
```

### Note format example:

Google Keep stores each note as a separate JSON file. The plugin handles:

-   Regular text notes
-   Checkbox/list notes (converted to markdown)
-   Notes with attachments (metadata only - files need manual handling)

## Troubleshooting

### "No JSON files found"

-   Use the "Browse Folder" button to select the correct folder
-   Ensure you're pointing to the "Keep" folder inside the Takeout archive
-   Check that the folder contains `.json` files

### Import errors

-   The progress dialog shows real-time error counts during import
-   Individual file errors are logged to the console for debugging
-   Most common issues: corrupted JSON files or unsupported note formats
-   The import continues even if some files fail, showing a final summary
-   Check the completion message for total success/error counts

### Path issues

-   Use the built-in folder browser instead of typing paths manually
-   The plugin will remember your last selected folder in settings
-   Check the "Google Keep Importer" section in Joplin's settings if needed

### Path examples:

-   **Windows**: `C:\Users\YourName\Downloads\Takeout\Keep`
-   **macOS**: `/Users/YourName/Downloads/Takeout/Keep`
-   **Linux**: `/home/username/Downloads/Takeout/Keep`

### Building

```bash
# Install dependencies
npm install

# Build the plugin
npm run dist

# The .jpl file will be created in the publish/ folder
```

## License

MIT License - feel free to modify and distribute!

## Contributing

Pull requests and issues are welcome! The modular architecture makes it easy to extend:

### Potential Enhancements:

-   **Media Support**: Handle attachments and media files from Keep exports
-   **Incremental Imports**: Support for updating previously imported notes
-   **Advanced Metadata**: Preserve more Google Keep properties
-   **Bulk Operations**: Additional import/export formats
-   **UI Improvements**: Enhanced progress tracking and user feedback

### Contributing Guidelines:

-   Follow the existing modular architecture
-   Add TypeScript types for new features
-   Include error handling and user feedback
-   Test with various Google Keep export formats

---

**Note**: This plugin imports notes from Google Keep's JSON export format. It does not sync with Google Keep - it's a one-time import tool for migrating your data to Joplin.
