import joplin from 'api';
import { MenuItemLocation } from 'api/types';
import { SettingsManager } from './settings';
import { DialogManager } from './dialog';
import { ImportManager } from './importer';

joplin.plugins.register({
	onStart: async function () {
		// Register settings
		await SettingsManager.registerSettings();

		// Create the import dialog
		const importDialog = await joplin.views.dialogs.create('googleKeepImportDialog');
		await joplin.views.dialogs.addScript(importDialog, './webview.css');
		await joplin.views.dialogs.setFitToContent(importDialog, false);

		// Register browse folder command
		await joplin.commands.register({
			name: 'googleKeepBrowseFolder',
			label: 'Browse for Google Keep folder',
			execute: async () => {
				try {
					const result = await joplin.views.dialogs.showOpenDialog({
						title: 'Select Google Keep folder',
						message: 'Select the folder containing Google Keep JSON files',
						properties: ['openDirectory'],
					});

					if (result && result.filePaths && result.filePaths.length > 0) {
						const folderPath = result.filePaths[0];
						await SettingsManager.setFolderPath(folderPath);
						await showFolderValidationMessage(folderPath);
					}
				} catch (error) {
					console.error('GoogleKeepImporter: Error in browse folder command:', error);
					await joplin.views.dialogs.showMessageBox(`Error selecting folder: ${error.message}`);
				}
			},
		});

		// Register the main import command
		await joplin.commands.register({
			name: 'googleKeepImport',
			label: 'Import from Google Keep',
			iconName: 'fas fa-file-import',
			execute: async () => {
				await showImportDialog(importDialog);
			},
		});

		// Register the import command in Tools menu
		await joplin.views.menuItems.create('googleKeepImportMenu', 'googleKeepImport', MenuItemLocation.Tools);
	},
});

async function showFolderValidationMessage(folderPath: string): Promise<void> {
	const { FileScanner } = await import('./file-scanner');
	const validation = await FileScanner.validateFolder(folderPath);
	await joplin.views.dialogs.showMessageBox(validation.message);
}

async function showImportDialog(dialog: any): Promise<void> {
	const settings = await SettingsManager.getSettings();
	const { fileList, fileCount } = await DialogManager.generateFileList(settings.folderPath);

	const html = DialogManager.generateDialogHtml(settings, fileList, fileCount);
	await joplin.views.dialogs.setHtml(dialog, html);

	const canImport = settings.folderPath && fileCount > 0;
	const importButtonTitle = DialogManager.getImportButtonTitle(canImport, fileCount);

	await joplin.views.dialogs.setButtons(dialog, [
		{ id: 'browse', title: 'Browse Folder' },
		{ id: 'import', title: importButtonTitle },
		{ id: 'cancel', title: 'Cancel' },
	]);

	const result = await joplin.views.dialogs.open(dialog);

	if (result.id === 'browse') {
		await joplin.commands.execute('googleKeepBrowseFolder');
		await showImportDialog(dialog);
	} else if (result.id === 'import') {
		if (!canImport) {
			await joplin.views.dialogs.showMessageBox(
				'No Google Keep files found. Please select a folder containing Google Keep JSON files first.'
			);
			await showImportDialog(dialog);
			return;
		}

		// Start import with progress dialog
		await DialogManager.showProgressDialog(fileCount);
	}
}
