import * as fs from 'fs-extra';

export class FileScanner {
	static async scanFolder(folderPath: string): Promise<string[]> {
		try {
			const files = await fs.readdir(folderPath);
			return files.filter((file: string) => file.endsWith('.json') && !file.startsWith('.'));
		} catch (error) {
			throw new Error(`Error reading folder: ${error.message}`);
		}
	}

	static async validateFolder(folderPath: string): Promise<{ isValid: boolean; fileCount: number; message: string }> {
		try {
			const jsonFiles = await this.scanFolder(folderPath);

			if (jsonFiles.length > 0) {
				return {
					isValid: true,
					fileCount: jsonFiles.length,
					message: `Found ${jsonFiles.length} Google Keep files in the selected folder!\n\nYou can now use "Import from Google Keep" from the Tools menu to import your notes.`,
				};
			} else {
				return {
					isValid: false,
					fileCount: 0,
					message: `No Google Keep JSON files found in the selected folder.\n\nPlease make sure you've selected the "Keep" folder from your Google Takeout download.`,
				};
			}
		} catch (error) {
			return {
				isValid: false,
				fileCount: 0,
				message: `Error reading folder: ${error.message}\n\nPlease make sure the path is correct and the folder is accessible.`,
			};
		}
	}

	static async readJsonFile(filePath: string): Promise<any> {
		try {
			const fileContent = await fs.readFile(filePath, 'utf8');
			return JSON.parse(fileContent);
		} catch (error) {
			throw new Error(`Error reading file ${filePath}: ${error.message}`);
		}
	}
}
