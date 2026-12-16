
const isResolved = (status = '') =>
    ['done', 'closed', 'resolved'].includes(status.toLowerCase());

export function analyzeRelease(issues = []) {
    const risks = [];

    let waitingCount = 0;
    let unassignedCount = 0;
    let highPriorityCount = 0;

    issues.forEach((issue) => {
        const status = issue.status || 'Unknown';
        const priority = issue.priority || 'Unassigned';
        const assignee = issue.assignee || 'Unassigned';

        if (isResolved(status)) return;

        if (status.toLowerCase().includes('waiting')) {
            waitingCount++;

            risks.push({
                issueKey: issue.key,
                level: 'Medium',
                title: 'Waiting for support',
                description: `${issue.key} is waiting for support. Follow up before release.`
            });
        }

        if (assignee.toLowerCase() === 'unassigned') {
            unassignedCount++;

            risks.push({
                issueKey: issue.key,
                level: 'Medium',
                title: 'Unassigned issue',
                description: `${issue.key} has no assigned owner. Assign someone to track it.`
            });
        }

        if (['highest', 'high', 'critical', 'blocker'].includes(priority.toLowerCase())) {
            highPriorityCount++;

            risks.push({
                issueKey: issue.key,
                level: 'High',
                title: 'High-priority issue',
                description: `${issue.key} has ${priority} priority and needs review.`
            });
        }
    });

    const score = Math.max(
        0,
        100
        - Math.min(35, waitingCount * 8)
        - Math.min(25, unassignedCount * 5)
        - Math.min(30, highPriorityCount * 10)
    );

    const recommendations = [];

    if (waitingCount > 0) {
        recommendations.push('Follow up on issues waiting for support.');
    }

    if (unassignedCount > 0) {
        recommendations.push('Assign owners to all unassigned issues.');
    }

    if (highPriorityCount > 0) {
        recommendations.push('Review high-priority issues before release.');
    }

    if (risks.length === 0) {
        recommendations.push('No risks detected by the current rules. Continue release validation.');
    }

    return {
        score,
        totalIssues: issues.length,
        riskCount: risks.length,
        risks,
        recommendations
    };
}
