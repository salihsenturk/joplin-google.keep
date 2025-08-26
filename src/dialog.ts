import joplin from 'api';
import { ImportSettings } from './types';
import { FileScanner } from './file-scanner';
import { ImportManager } from './importer';

export class DialogManager {
	static generateDialogHtml(
		settings: ImportSettings,
		fileList: string,
		fileCount: number,
		isImporting: boolean = false
	): string {
		const disabledClass = isImporting ? 'disabled' : '';
		const disabledAttr = isImporting ? 'disabled' : '';

		return `
			<div class="import-dialog-container ${disabledClass}">
				<div class="header">
					<h2>🎯 Import from Google Keep</h2>
					<p>Import your notes from Google Keep into Joplin. First, export your data from <a href="https://takeout.google.com" target="_blank">Google Takeout</a>.</p>
				</div>

				<div class="folder-section">
					<h3>📁 Google Keep Folder</h3>
					<div class="folder-display">
						<input type="text" id="folderPath" value="${
							settings.folderPath
						}" placeholder="No folder selected - click 'Browse Folder' button below" readonly ${disabledAttr}>
					</div>
					<p class="help-text">Use the "Browse Folder" button below to select the "Keep" folder from your Google Takeout download.</p>

					${fileList}
				</div>

				<div class="options-section">
					<h3>⚙️ Import Options</h3>
					<div class="options">
						<label class="option-item">
							<input type="checkbox" name="createNotebook" ${settings.createNotebook ? 'checked' : ''} ${disabledAttr}>
							<span class="checkmark"></span>
							Create "Google Keep Import" notebook
						</label>
						<label class="option-item">
							<input type="checkbox" name="preserveLabels" ${settings.preserveLabels ? 'checked' : ''} ${disabledAttr}>
							<span class="checkmark"></span>
							Convert Keep labels to Joplin tags
						</label>
						<label class="option-item">
							<input type="checkbox" name="preserveColors" ${settings.preserveColors ? 'checked' : ''} ${disabledAttr}>
							<span class="checkmark"></span>
							Add color information as note metadata
						</label>
						<label class="option-item">
							<input type="checkbox" name="includeArchived" ${settings.includeArchived ? 'checked' : ''} ${disabledAttr}>
							<span class="checkmark"></span>
							Include archived notes
						</label>
						<label class="option-item">
							<input type="checkbox" name="includeTrashed" ${settings.includeTrashed ? 'checked' : ''} ${disabledAttr}>
							<span class="checkmark"></span>
							Include trashed notes
						</label>
					</div>
				</div>

				<div id="progress-section" class="progress-section" style="display: none;">
					<h3>📊 Import Progress</h3>
					<div class="progress-bar">
						<div class="progress-fill" id="progressFill"></div>
					</div>
					<div id="progressText" class="progress-text">Ready to import...</div>
				</div>

				<script>
					function updateProgress(progress) {
						const progressSection = document.getElementById('progress-section');
						const progressFill = document.getElementById('progressFill');
						const progressText = document.getElementById('progressText');

						progressSection.style.display = 'block';

						const percentage = Math.round((progress.processed / progress.total) * 100);
						progressFill.style.width = percentage + '%';

						let text = \`Processing: \${progress.processed}/\${progress.total} (\${percentage}%)\`;
						if (progress.current) {
							text += \` - \${progress.current}\`;
						}
						if (progress.errors > 0) {
							text += \` - \${progress.errors} errors\`;
						}

						progressText.textContent = text;

						if (progress.processed >= progress.total) {
							progressText.innerHTML = \`
								<div class="completion-message">
									✅ <strong>Import completed!</strong><br>
									📝 \${progress.success} notes imported successfully
									\${progress.errors > 0 ? \`<br>⚠️ \${progress.errors} files had errors\` : ''}
								</div>
							\`;
						}
					}

					function showImportStarted() {
						const container = document.querySelector('.import-dialog-container');
						if (container) {
							container.classList.add('disabled');
						}

						// Disable all form elements
						const inputs = document.querySelectorAll('input, button');
						inputs.forEach(input => input.disabled = true);
					}
				</script>
			</div>
		`;
	}

	static async generateFileList(folderPath: string): Promise<{ fileList: string; fileCount: number }> {
		if (!folderPath) {
			return { fileList: '', fileCount: 0 };
		}

		try {
			const jsonFiles = await FileScanner.scanFolder(folderPath);
			const fileCount = jsonFiles.length;

			if (jsonFiles.length > 0) {
				const displayFiles = jsonFiles.slice(0, 10); // Show first 10 files
				const fileList = `
					<div class="file-list-preview">
						<strong>Found ${jsonFiles.length} JSON files:</strong>
						<div class="file-items">
							${displayFiles.map((f) => `<div class="file-item">📄 ${f}</div>`).join('')}
							${jsonFiles.length > 10 ? `<div class="file-item">... and ${jsonFiles.length - 10} more files</div>` : ''}
						</div>
					</div>
				`;
				return { fileList, fileCount };
			} else {
				return {
					fileList: `<div class="error-message">⚠️ No JSON files found in the selected folder.</div>`,
					fileCount: 0,
				};
			}
		} catch (error) {
			return {
				fileList: `<div class="error-message">❌ Error reading folder: ${error.message}</div>`,
				fileCount: 0,
			};
		}
	}

	static getImportButtonTitle(canImport: boolean, fileCount: number): string {
		return canImport ? `Start Import (${fileCount} files found)` : 'Start Import';
	}

	static async showProgressDialog(fileCount: number): Promise<void> {
		// Create a separate progress dialog
		const progressDialog = await joplin.views.dialogs.create('googleKeepProgressDialog');
		await joplin.views.dialogs.addScript(progressDialog, './webview.css');
		await joplin.views.dialogs.setFitToContent(progressDialog, false);

		try {
			// Start the import process
			ImportManager.resetProgress();

			// Start import in background
			let importComplete = false;
			let importResult: any = null;
			let importError: any = null;

			// Start import without blocking
			ImportManager.performImport().then(
				(result) => {
					importResult = result;
					importComplete = true;
				},
				(error) => {
					importError = error;
					importComplete = true;
				}
			);

			// Set initial HTML and show dialog
			let progress = ImportManager.getCurrentProgress();
			let progressHtml = this.generateProgressHtml(fileCount, progress);
			await joplin.views.dialogs.setHtml(progressDialog, progressHtml);
			await joplin.views.dialogs.setButtons(progressDialog, [{ id: 'close', title: 'Close' }]);

			// Start showing the dialog (but don't wait for it to close yet)
			const dialogPromise = joplin.views.dialogs.open(progressDialog);

			// Poll for progress updates until import is complete
			while (!importComplete) {
				await new Promise((resolve) => setTimeout(resolve, 500)); // Wait 500ms

				progress = ImportManager.getCurrentProgress();
				progressHtml = this.generateProgressHtml(fileCount, progress);
				await joplin.views.dialogs.setHtml(progressDialog, progressHtml);
			}

			// Handle import error
			if (importError) {
				throw importError;
			}

			// Update final progress
			const finalHtml = this.generateProgressHtml(fileCount, importResult);
			await joplin.views.dialogs.setHtml(progressDialog, finalHtml);

			// Wait for user to close the progress dialog
			await dialogPromise;

			// Show final completion message
			await joplin.views.dialogs.showMessageBox(
				`Import completed!

📝 ${importResult.success} notes imported successfully
${importResult.errors > 0 ? `⚠️ ${importResult.errors} files had errors` : ''}

You can run the import command again from the Tools menu if needed.`
			);
		} catch (error) {
			console.error('Import error:', error);
			await joplin.views.dialogs.showMessageBox(`Import error: ${error.message}`);
		}
	}

	private static generateProgressHtml(fileCount: number, progress: any): string {
		const percentage = progress.total > 0 ? Math.round((progress.processed / progress.total) * 100) : 0;

		let statusText = 'Initializing import...';
		if (progress.total > 0) {
			statusText = `Processing: ${progress.processed}/${progress.total} (${percentage}%)`;
			if (progress.current) {
				statusText += ` - ${progress.current}`;
			}
			if (progress.errors > 0) {
				statusText += ` - ${progress.errors} errors`;
			}
		}

		let completionMessage = '';
		if (progress.processed >= progress.total && progress.total > 0) {
			completionMessage = `
				<div class="completion-message">
					✅ <strong>Import completed!</strong><br>
					📝 ${progress.success} notes imported successfully
					${progress.errors > 0 ? `<br>⚠️ ${progress.errors} files had errors` : ''}
				</div>
			`;
		}

		return `
			<div class="import-dialog-container">
				<div class="header">
					<h2>🚀 Importing from Google Keep</h2>
					<p>Please wait while your ${fileCount} notes are being imported...</p>
				</div>

				<div id="progress-section" class="progress-section" style="display: block;">
					<h3>📊 Import Progress</h3>
					<div class="progress-bar">
						<div class="progress-fill" id="progressFill" style="width: ${percentage}%;"></div>
					</div>
					<div id="progressText" class="progress-text">${statusText}</div>
					${completionMessage}
				</div>
			</div>
		`;
	}
}
