
import { TabModifierSettings } from './types';

export class SyncService {
    private static readonly GITEE_API_URL = 'https://gitee.com/api/v5';
    private static readonly GITHUB_API_URL = 'https://api.github.com';
    private static readonly FILENAME = 'tabee-my-config.json';

    // --- GITEE ---

    static async uploadToGitee(token: string, data: TabModifierSettings, gistId?: string): Promise<string> {
        const content = JSON.stringify(data, null, 2);
        const files = {
            [this.FILENAME]: {
                content: content,
            },
        };

        if (gistId) {
            // Update existing Gist
            const response = await fetch(`${this.GITEE_API_URL}/gists/${gistId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `token ${token}`,
                },
                body: JSON.stringify({ files, description: 'Tabee Configuration Sync' }),
            });

            if (!response.ok) {
                throw new Error(`Gitee Sync Failed: ${response.statusText}`);
            }
            const json = await response.json();
            return json.id;
        } else {
            // Create new Gist
            const response = await fetch(`${this.GITEE_API_URL}/gists`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `token ${token}`,
                },
                body: JSON.stringify({
                    files,
                    description: 'Tabee Configuration Sync',
                    public: false, // Private by default
                }),
            });

            if (!response.ok) {
                throw new Error(`Gitee Sync Failed: ${response.statusText}`);
            }
            const json = await response.json();
            return json.id;
        }
    }

    static async downloadFromGitee(token: string, gistId: string): Promise<TabModifierSettings> {
        const response = await fetch(`${this.GITEE_API_URL}/gists/${gistId}?access_token=${token}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`Gitee Download Failed: ${response.statusText}`);
        }

        const json = await response.json();
        const file = json.files[this.FILENAME];

        if (!file) {
            throw new Error('Tabee configuration file not found in Gist');
        }

        return JSON.parse(file.content);
    }

    // --- GITHUB ---

    static async uploadToGitHub(token: string, data: TabModifierSettings, gistId?: string): Promise<string> {
        const content = JSON.stringify(data, null, 2);
        const files = {
            [this.FILENAME]: {
                content: content,
            },
        };

        if (gistId) {
            // Update existing Gist
            const response = await fetch(`${this.GITHUB_API_URL}/gists/${gistId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `token ${token}`,
                },
                body: JSON.stringify({ files, description: 'Tabee Configuration Sync' }),
            });

            if (!response.ok) {
                throw new Error(`GitHub Sync Failed: ${response.statusText}`);
            }
            const json = await response.json();
            return json.id;
        } else {
            // Create new Gist
            const response = await fetch(`${this.GITHUB_API_URL}/gists`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `token ${token}`,
                },
                body: JSON.stringify({
                    files,
                    description: 'Tabee Configuration Sync',
                    public: false, // Secret by default
                }),
            });

            if (!response.ok) {
                throw new Error(`GitHub Sync Failed: ${response.statusText}`);
            }
            const json = await response.json();
            return json.id;
        }
    }

    static async downloadFromGitHub(token: string, gistId: string): Promise<TabModifierSettings> {
        const response = await fetch(`${this.GITHUB_API_URL}/gists/${gistId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `token ${token}`,
            },
        });

        if (!response.ok) {
            throw new Error(`GitHub Download Failed: ${response.statusText}`);
        }

        const json = await response.json();
        const file = json.files[this.FILENAME];

        if (!file) {
            throw new Error('Tabee configuration file not found in Gist');
        }

        return JSON.parse(file.content);
    }
}
