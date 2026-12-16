
import React, { useEffect, useState } from 'react';
import { invoke } from '@forge/bridge';
import { analyzeRelease } from './riskAnalysis';

function App() {
    const [data, setData] = useState(null);
    const [versions, setVersions] = useState([]);
    const [selectedVersion, setSelectedVersion] = useState('');
    const [analysis, setAnalysis] = useState(null);

    const [loading, setLoading] = useState(true);
    const [versionsLoading, setVersionsLoading] = useState(true);
    const [analyzing, setAnalyzing] = useState(false);

    const [error, setError] = useState('');
    const [releaseError, setReleaseError] = useState('');

    const loadIssues = async () => {
        setLoading(true);
        setError('');

        try {
            const result = await invoke('getText');

            if (!result.success) {
                throw new Error(
                    result.error || 'Unable to load Jira issues'
                );
            }

            setData(result);
        } catch (err) {
            setError(err.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const loadVersions = async () => {
        setVersionsLoading(true);
        setReleaseError('');

        try {
            const result = await invoke('getVersions');

            if (!result.success) {
                throw new Error(
                    result.error || 'Unable to load Jira releases'
                );
            }

            setVersions(result.versions || []);
        } catch (err) {
            setReleaseError(
                err.message || 'Unable to load Jira releases'
            );
        } finally {
            setVersionsLoading(false);
        }
    };

    const analyseSelectedRelease = async () => {
        if (!selectedVersion) {
            setReleaseError('Please select a release first.');
            return;
        }

        setAnalyzing(true);
        setReleaseError('');
        setAnalysis(null);

        try {
            const result = await invoke('getReleaseIssues', {
                versionId: selectedVersion
            });

            if (!result.success) {
                throw new Error(
                    result.error || 'Unable to fetch release issues'
                );
            }

            setAnalysis({
                releaseId: selectedVersion,
                total: result.total,
                issues: result.issues,
                report: analyzeRelease(result.issues)
            });
        } catch (err) {
            setReleaseError(
                err.message || 'Release analysis failed'
            );
        } finally {
            setAnalyzing(false);
        }
    };

    useEffect(() => {
        loadIssues();
        loadVersions();
    }, []);

    const selectedRelease = versions.find(
        (version) => String(version.id) === selectedVersion
    );

    const cardStyle = {
        background: 'white',
        padding: '20px',
        marginBottom: '20px',
        borderRadius: '8px',
        border: '1px solid #DFE1E6'
    };

    const buttonStyle = {
        padding: '10px 18px',
        background: '#0052CC',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        marginRight: '10px'
    };

    return (
        <div style={{
            fontFamily: 'Arial, sans-serif',
            padding: '24px',
            color: '#172B4D',
            background: '#F4F5F7',
            minHeight: '100vh'
        }}>
            <h1>ShipSense AI</h1>
            <p>AI Release Readiness & Risk Dashboard</p>

            <div style={cardStyle}>
                <h2>Release Scope Selector</h2>

                <p>
                    Select a Jira release to analyse its
                    associated issues and release risks.
                </p>

                {versionsLoading ? (
                    <p>Loading Jira releases...</p>
                ) : versions.length === 0 ? (
                    <p>
                        No Jira releases found. Create a version
                        in your Jira project and refresh.
                    </p>
                ) : (
                    <>
                        <label
                            htmlFor="releaseSelector"
                            style={{
                                display: 'block',
                                marginBottom: '8px',
                                fontWeight: 'bold'
                            }}
                        >
                            Select Release
                        </label>

                        <select
                            id="releaseSelector"
                            value={selectedVersion}
                            onChange={(event) => {
                                setSelectedVersion(event.target.value);
                                setAnalysis(null);
                                setReleaseError('');
                            }}
                            style={{
                                padding: '10px',
                                width: '100%',
                                maxWidth: '400px',
                                marginBottom: '16px',
                                borderRadius: '6px',
                                border: '1px solid #B3BAC5'
                            }}
                        >
                            <option value="">Choose a release</option>

                            {versions.map((version) => (
                                <option
                                    key={version.id}
                                    value={String(version.id)}
                                >
                                    {version.name}
                                    {version.released ? ' (Released)' : ''}
                                </option>
                            ))}
                        </select>

                        {selectedRelease && (
                            <p>
                                <strong>Selected:</strong>{' '}
                                {selectedRelease.name}
                                {selectedRelease.releaseDate
                                    ? ` | Release Date: ${selectedRelease.releaseDate}`
                                    : ''}
                            </p>
                        )}

                        <button
                            onClick={analyseSelectedRelease}
                            disabled={!selectedVersion || analyzing}
                            style={{
                                ...buttonStyle,
                                opacity: !selectedVersion || analyzing
                                    ? 0.6
                                    : 1
                            }}
                        >
                            {analyzing
                                ? 'Analysing...'
                                : 'Analyse Release'}
                        </button>
                    </>
                )}

                {releaseError && (
                    <p style={{ color: '#DE350B' }}>
                        {releaseError}
                    </p>
                )}
            </div>

            {analysis && (
                <div style={cardStyle}>
                    <h2>Release Analysis Report</h2>

                    <h3>{selectedRelease?.name}</h3>

                    <h1 style={{
                        fontSize: '42px',
                        margin: '10px 0'
                    }}>
                        {analysis.report.score}/100
                    </h1>

                    <p>Release Readiness Score</p>
                    <p>Total Issues: {analysis.total}</p>
                    <p>Total Risks: {analysis.report.riskCount}</p>

                    <h3>Detected Risks</h3>

                    {analysis.report.risks.length === 0 ? (
                        <p>No risks detected by the current rules.</p>
                    ) : (
                        analysis.report.risks.map((risk, index) => (
                            <div
                                key={`${risk.issueKey}-${index}`}
                                style={{
                                    padding: '12px',
                                    marginBottom: '10px',
                                    borderLeft: `4px solid ${
                                        risk.level === 'High'
                                            ? '#DE350B'
                                            : '#FFAB00'
                                    }`,
                                    background: '#F4F5F7',
                                    borderRadius: '4px'
                                }}
                            >
                                <strong>
                                    {risk.level}: {risk.title}
                                </strong>
                                <p>Issue: {risk.issueKey}</p>
                                <p>{risk.description}</p>
                            </div>
                        ))
                    )}

                    <h3>Recommendations</h3>

                    <ul>
                        {analysis.report.recommendations.map(
                            (item, index) => (
                                <li key={index}>{item}</li>
                            )
                        )}
                    </ul>
                </div>
            )}

            <div style={cardStyle}>
                <h2>Jira Overview</h2>

                <button
                    onClick={loadIssues}
                    disabled={loading}
                    style={buttonStyle}
                >
                    {loading ? 'Loading...' : 'Refresh Issues'}
                </button>

                {loading && <p>Fetching Jira issues...</p>}

                {error && (
                    <p style={{ color: '#DE350B' }}>{error}</p>
                )}

                {data && (
                    <>
                        <p>Total matching issues: {data.total}</p>

                        <h3>Recent Issues</h3>

                        {data.issues.length === 0 ? (
                            <p>No Jira issues found.</p>
                        ) : (
                            data.issues.map((issue) => (
                                <div
                                    key={issue.key}
                                    style={{
                                        background: '#F4F5F7',
                                        padding: '16px',
                                        marginBottom: '12px',
                                        borderRadius: '6px',
                                        border: '1px solid #DFE1E6'
                                    }}
                                >
                                    <strong>{issue.key}</strong>
                                    <h3>{issue.summary}</h3>
                                    <p>Status: {issue.status}</p>
                                    <p>Priority: {issue.priority}</p>
                                    <p>Assignee: {issue.assignee}</p>
                                    <p>Type: {issue.issueType}</p>
                                </div>
                            ))
                        )}
                    </>
                )}
            </div>

            <p style={{
                fontSize: '12px',
                color: '#6B778C'
            }}>
                Risk analysis uses the currently configured
                rule-based checks. Scores are estimates, not
                AI predictions.
            </p>
        </div>
    );
}

export default App;
