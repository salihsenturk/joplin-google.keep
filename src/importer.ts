import joplin from 'api';
import { ImportProgress, ImportSettings } from './types';
import { SettingsManager } from './settings';
import { FileScanner } from './file-scanner';
import { NoteConverter } from './note-converter';

export class ImportManager {
	private static currentProgress: ImportProgress = {
		processed: 0,
		total: 0,
		current: '',
		success: 0,
		errors: 0,
	};

	static async performImport(onProgress?: (progress: ImportProgress) => void): Promise<ImportProgress> {
		const settings = await SettingsManager.getSettings();
		const folderPath = settings.folderPath;

		if (!folderPath) {
			throw new Error('No folder path configured');
		}

		try {
			// Validate folder and get JSON files
			await FileScanner.validateFolder(folderPath);
			const jsonFiles = await FileScanner.scanFolder(folderPath);

			if (jsonFiles.length === 0) {
				throw new Error('No JSON files found in the selected folder');
			}

			// Initialize progress
			this.currentProgress = {
				processed: 0,
				total: jsonFiles.length,
				current: 'Starting import...',
				success: 0,
				errors: 0,
			};

			// Send initial progress
			if (onProgress) {
				onProgress({ ...this.currentProgress });
			}

			// Create notebook if requested
			let targetFolderId = '';
			if (settings.createNotebook) {
				this.currentProgress.current = 'Creating import notebook...';
				if (onProgress) {
					onProgress({ ...this.currentProgress });
				}

				const importFolder = await joplin.data.post(['folders'], null, {
					title: 'Google Keep Import',
					parent_id: '',
				});
				targetFolderId = importFolder.id;
			}

			// Process each JSON file
			for (const filename of jsonFiles) {
				this.currentProgress.current = filename;

				if (onProgress) {
					onProgress({ ...this.currentProgress });
				}

				try {
					const filePath = require('path').join(folderPath, filename);
					const keepNote = await FileScanner.readJsonFile(filePath);
					const shouldSkip = NoteConverter.shouldSkipNote(keepNote, settings);

					if (!shouldSkip) {
						const noteData = NoteConverter.convertToJoplinNote(keepNote, targetFolderId, settings);
						const createdNote = await NoteConverter.createJoplinNote(noteData);

						// Add tags if needed
						await NoteConverter.addTags(createdNote, keepNote, settings);

						this.currentProgress.success++;
					}
				} catch (error) {
					console.error(`Error processing ${filename}:`, error);
					this.currentProgress.errors++;
				}

				this.currentProgress.processed++;

				// Send progress update after processing each file
				if (onProgress) {
					onProgress({ ...this.currentProgress });
				}
			}

			this.currentProgress.current = 'Import completed!';
			if (onProgress) {
				onProgress({ ...this.currentProgress });
			}

			return this.currentProgress;
		} catch (error) {
			console.error('Import error:', error);
			throw error;
		}
	}

	static getCurrentProgress(): ImportProgress {
		return { ...this.currentProgress };
	}

	static resetProgress(): void {
		this.currentProgress = {
			processed: 0,
			total: 0,
			current: '',
			success: 0,
			errors: 0,
		};
	}
}
