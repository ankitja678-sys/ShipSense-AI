
import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const resolver = new Resolver();

resolver.define('getText', async () => {
    try {
        const response = await api.asApp().requestJira(
            route`/rest/api/3/search/jql?jql=project%20%3D%20SA%20ORDER%20BY%20created%20DESC&maxResults=10&fields=summary,status,priority,assignee,issuetype`
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Jira API error:', response.status, errorText);

            return {
                success: false,
                error: `Jira API returned status ${response.status}: ${errorText}`
            };
        }

        const result = await response.json();

        const issues = (result.issues || []).map((issue) => ({
            key: issue.key,
            summary: issue.fields.summary,
            status: issue.fields.status?.name ?? 'Unknown',
            priority: issue.fields.priority?.name ?? 'Unassigned',
            assignee: issue.fields.assignee?.displayName ?? 'Unassigned',
            issueType: issue.fields.issuetype?.name ?? 'Unknown'
        }));

        return {
            success: true,
            total: issues.length,
            issues
        };
    } catch (error) {
        console.error('Failed to fetch Jira issues:', error);

        return {
            success: false,
            error: error.message || 'Unable to fetch Jira issues'
        };
    }
});


resolver.define('getVersions', async () => {
    try {
        const response = await api.asApp().requestJira(
            route`/rest/api/3/project/SA/versions`
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Jira versions API error:', response.status, errorText);

            return {
                success: false,
                error: `Jira API returned status ${response.status}: ${errorText}`
            };
        }

        const versions = await response.json();

        return {
            success: true,
            versions: versions.map((version) => ({
                id: version.id,
                name: version.name,
                released: version.released,
                releaseDate: version.releaseDate || null
            }))
        };
    } catch (error) {
        console.error('Failed to fetch Jira versions:', error);

        return {
            success: false,
            error: error.message || 'Unable to fetch project versions'
        };
    }
});

resolver.define('getReleaseIssues', async ({ payload }) => {
    try {
        const versionId = String(payload?.versionId || '');

        // Accept only numeric Jira version IDs
        if (!/^\d+$/.test(versionId)) {
            return {
                success: false,
                error: 'Please select a valid release.'
            };
        }

        const jql =
            `project = SA AND fixVersion = ${versionId} ORDER BY created DESC`;

        const response = await api.asApp().requestJira(
            route`/rest/api/3/search/jql?jql=${jql}&maxResults=100&fields=summary,status,priority,assignee,issuetype`
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Jira release issues API error:', response.status, errorText);

            return {
                success: false,
                error: `Jira API returned status ${response.status}: ${errorText}`
            };
        }

        const result = await response.json();

        const issues = (result.issues || []).map((issue) => ({
            key: issue.key,
            summary: issue.fields.summary,
            status: issue.fields.status?.name ?? 'Unknown',
            priority: issue.fields.priority?.name ?? 'Unassigned',
            assignee: issue.fields.assignee?.displayName ?? 'Unassigned',
            issueType: issue.fields.issuetype?.name ?? 'Unknown'
        }));

        return {
            success: true,
            total: issues.length,
            issues
        };
    } catch (error) {
        console.error('Failed to fetch release issues:', error);

        return {
            success: false,
            error: error.message || 'Unable to fetch release issues'
        };
    }
});


export const handler = resolver.getDefinitions();
