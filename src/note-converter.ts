import joplin from 'api';
import { GoogleKeepNote, ImportOptions } from './types';

export class NoteConverter {
	static convertToJoplinNote(keepNote: GoogleKeepNote, folderId: string, options: ImportOptions): any {
		// Convert Keep note to Joplin note format
		let title = keepNote.title || 'Untitled';
		let body = '';

		// Handle different note types
		if (keepNote.textContent) {
			body = keepNote.textContent;
		}

		if (keepNote.listContent && keepNote.listContent.length > 0) {
			// Convert list to markdown checklist
			const listItems = keepNote.listContent
				.map((item) => {
					const checkbox = item.isChecked ? '[x]' : '[ ]';
					return `- ${checkbox} ${item.text}`;
				})
				.join('\n');

			body = body ? `${body}\n\n${listItems}` : listItems;
		}

		// Add metadata
		if (options.preserveColors && keepNote.color) {
			body = `<!-- Google Keep Color: ${keepNote.color} -->\n\n${body}`;
		}

		if (keepNote.isPinned) {
			body = `<!-- Pinned in Google Keep -->\n\n${body}`;
		}

		// Create the note data
		const noteData: any = {
			title: title,
			body: body,
			parent_id: folderId,
			is_shared: 0, // Prevent sharing
		};

		// Set creation/modification dates if available
		if (keepNote.createdTimestampUsec) {
			noteData.user_created_time = Math.floor(keepNote.createdTimestampUsec / 1000);
		}
		if (keepNote.userEditedTimestampUsec) {
			noteData.user_updated_time = Math.floor(keepNote.userEditedTimestampUsec / 1000);
		}

		return noteData;
	}

	static async createJoplinNote(noteData: any): Promise<any> {
		return await joplin.data.post(['notes'], null, noteData);
	}

	static async addTags(note: any, keepNote: GoogleKeepNote, options: ImportOptions): Promise<void> {
		if (!options.preserveLabels || !keepNote.labels || keepNote.labels.length === 0) {
			return;
		}

		for (const label of keepNote.labels) {
			try {
				// Create or get existing tag
				const tags = await joplin.data.get(['tags'], { fields: ['id', 'title'] });
				let tag = tags.items.find((t: any) => t.title === label.name);

				if (!tag) {
					tag = await joplin.data.post(['tags'], null, { title: label.name });
				}

				// Link tag to note
				await joplin.data.post(['tags', tag.id, 'notes'], null, { id: note.id });
			} catch (error) {
				console.error(`Error adding tag ${label.name}:`, error);
			}
		}
	}

	static shouldSkipNote(keepNote: GoogleKeepNote, options: ImportOptions): boolean {
		if (keepNote.isTrashed && !options.includeTrashed) {
			return true;
		}
		if (keepNote.isArchived && !options.includeArchived) {
			return true;
		}
		return false;
	}
}
