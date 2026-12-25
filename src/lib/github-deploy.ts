import fs from 'fs';
import path from 'path';
import { checkpointDb, getDatabaseFilePath } from './db';

export interface DeployResult {
  success: boolean;
  message: string;
  commitSha?: string;
  commitUrl?: string;
  details?: Record<string, unknown>;
}

/**
 * Server-side GitHub REST API deployer
 * Sends updated massajid.db to the configured GitHub repository
 */
export async function deployDatabaseToGitHub(): Promise<DeployResult> {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO; // format: owner/repo
  const branch = process.env.GITHUB_BRANCH || 'main';
  const targetPath = process.env.GITHUB_DB_PATH || 'massajid.db';

  if (!token) {
    return {
      success: false,
      message: 'Le token GITHUB_TOKEN n’est pas configuré sur le serveur (.env).',
    };
  }

  if (!repo || !repo.includes('/')) {
    return {
      success: false,
      message: 'Le dépôt GITHUB_REPO doit être défini sous la forme "owner/repo".',
    };
  }

  const dbFilePath = getDatabaseFilePath();
  if (!fs.existsSync(dbFilePath)) {
    return {
      success: false,
      message: `Fichier de base de données introuvable à l’emplacement: ${dbFilePath}`,
    };
  }

  try {
    // Flush any pending WAL edits directly into the .db file before uploading
    checkpointDb();

    // 1. Read the local database file as base64
    const fileBuffer = fs.readFileSync(dbFilePath);
    const base64Content = fileBuffer.toString('base64');
    const fileSizeKb = Math.round(fileBuffer.length / 1024);

    // Note: GitHub REST API contents endpoint supports files up to 100MB
    const apiUrl = `https://api.github.com/repos/${repo}/contents/${targetPath.replace(/^\/+/, '')}`;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github.v3+json',
      'User-Agent': 'Massajid-NextJS-App',
    };

    // 2. Fetch current file SHA if it exists
    let existingSha: string | undefined = undefined;
    const getResponse = await fetch(`${apiUrl}?ref=${branch}`, {
      method: 'GET',
      headers,
      cache: 'no-store',
    });

    if (getResponse.ok) {
      const existingData = await getResponse.json();
      existingSha = existingData.sha;
    } else if (getResponse.status !== 404) {
      const errText = await getResponse.text();
      return {
        success: false,
        message: `Erreur lors de la vérification du fichier sur GitHub: HTTP ${getResponse.status}`,
        details: { error: errText },
      };
    }

    // 3. PUT the updated database file
    const putBody: {
      message: string;
      content: string;
      branch: string;
      sha?: string;
    } = {
      message: `Update ${path.basename(targetPath)} (${fileSizeKb} KB) via Massajid Admin [skip ci]`,
      content: base64Content,
      branch,
    };

    if (existingSha) {
      putBody.sha = existingSha;
    }

    const putResponse = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(putBody),
    });

    if (!putResponse.ok) {
      const errData = await putResponse.json().catch(() => ({}));
      return {
        success: false,
        message: errData.message || `Échec de l'envoi du fichier sur GitHub (HTTP ${putResponse.status})`,
        details: errData,
      };
    }

    const putData = await putResponse.json();
    return {
      success: true,
      message: `Base de données (${fileSizeKb} Ko) déployée avec succès sur GitHub (${repo}@${branch}) !`,
      commitSha: putData.commit?.sha,
      commitUrl: putData.commit?.html_url,
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      message: `Erreur inattendue lors du déploiement GitHub: ${message}`,
    };
  }
}
