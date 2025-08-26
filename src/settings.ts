import joplin from 'api';
import { SettingItemType, SettingItemSubType } from 'api/types';
import { ImportSettings } from './types';

export class SettingsManager {
	static async registerSettings(): Promise<void> {
		// Register settings section
		await joplin.settings.registerSection('googleKeepImporter', {
			label: 'Google Keep Importer',
			iconName: 'fas fa-file-import',
			description: 'Import your notes from Google Keep to Joplin',
		});

		// Register settings
		await joplin.settings.registerSettings({
			'googleKeepImporter.folderPath': {
				type: SettingItemType.String,
				subType: SettingItemSubType.DirectoryPath,
				value: '',
				public: true,
				label: 'Google Keep folder path',
				description: 'Path to the folder containing Google Keep JSON files from Google Takeout',
				section: 'googleKeepImporter',
			},
			'googleKeepImporter.createNotebook': {
				type: SettingItemType.Bool,
				value: true,
				public: true,
				label: 'Create "Google Keep" notebook',
				description: 'Create a dedicated notebook for imported notes',
				section: 'googleKeepImporter',
			},
			'googleKeepImporter.preserveLabels': {
				type: SettingItemType.Bool,
				value: true,
				public: true,
				label: 'Convert Keep labels to Joplin tags',
				description: 'Convert Google Keep labels to Joplin tags',
				section: 'googleKeepImporter',
			},
			'googleKeepImporter.preserveColors': {
				type: SettingItemType.Bool,
				value: true,
				public: true,
				label: 'Add color information as note property',
				description: 'Add Google Keep color information as metadata in notes',
				section: 'googleKeepImporter',
			},
			'googleKeepImporter.includeArchived': {
				type: SettingItemType.Bool,
				value: false,
				public: true,
				label: 'Include archived notes',
				description: 'Import notes that were archived in Google Keep',
				section: 'googleKeepImporter',
			},
			'googleKeepImporter.includeTrashed': {
				type: SettingItemType.Bool,
				value: false,
				public: true,
				label: 'Include trashed notes',
				description: 'Import notes that were deleted in Google Keep',
				section: 'googleKeepImporter',
			},
		});
	}

	static async getSettings(): Promise<ImportSettings> {
		const settings = await joplin.settings.values([
			'googleKeepImporter.folderPath',
			'googleKeepImporter.createNotebook',
			'googleKeepImporter.preserveLabels',
			'googleKeepImporter.preserveColors',
			'googleKeepImporter.includeArchived',
			'googleKeepImporter.includeTrashed',
		]);

		return {
			folderPath: (settings['googleKeepImporter.folderPath'] as string) || '',
			createNotebook: settings['googleKeepImporter.createNotebook'] as boolean,
			preserveLabels: settings['googleKeepImporter.preserveLabels'] as boolean,
			preserveColors: settings['googleKeepImporter.preserveColors'] as boolean,
			includeArchived: settings['googleKeepImporter.includeArchived'] as boolean,
			includeTrashed: settings['googleKeepImporter.includeTrashed'] as boolean,
		};
	}

	static async setFolderPath(folderPath: string): Promise<void> {
		await joplin.settings.setValue('googleKeepImporter.folderPath', folderPath);
	}
}
