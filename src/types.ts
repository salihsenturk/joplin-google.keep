// Google Keep note structure (simplified)
export interface GoogleKeepNote {
	title?: string;
	textContent?: string;
	listContent?: Array<{
		text: string;
		isChecked?: boolean;
	}>;
	labels?: Array<{
		name: string;
	}>;
	color?: string;
	isPinned?: boolean;
	isArchived?: boolean;
	isTrashed?: boolean;
	attachments?: Array<{
		filePath: string;
		mimetype: string;
	}>;
	userEditedTimestampUsec?: number;
	createdTimestampUsec?: number;
}

export interface ImportProgress {
	total: number;
	processed: number;
	success: number;
	errors: number;
	current?: string;
}

export interface ImportOptions {
	createNotebook: boolean;
	preserveLabels: boolean;
	preserveColors: boolean;
	includeArchived: boolean;
	includeTrashed: boolean;
}

export interface ImportSettings {
	folderPath: string;
	createNotebook: boolean;
	preserveLabels: boolean;
	preserveColors: boolean;
	includeArchived: boolean;
	includeTrashed: boolean;
}
