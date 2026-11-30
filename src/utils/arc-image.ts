import { Octokit } from '@octokit/rest';
import { MAIN_BRANCH, REPOS } from '../constants.js';
import { getContent } from './github-utils.js';

const LINUX_IMAGE_REGEX =
  /if eq .cpuArch "amd64".*\n.*image: ghcr.io\/actions\/actions-runner:([0-9]+\.[0-9]+\.[0-9]+@sha256:[a-f0-9]{64}).*\n.*{{- else }}.*\n.*image: ghcr.io\/actions\/actions-runner:([0-9]+\.[0-9]+\.[0-9]+@sha256:[a-f0-9]{64})/;

export async function getFileContent(octokit: Octokit, filePath: string, ref = MAIN_BRANCH) {
  const data = await getContent(octokit, {
    ...REPOS.electronInfra,
    path: filePath,
    ref,
  });
  if (data !== null) {
    return { raw: data.content, sha: data.sha };
  }
  throw 'wat';
}

export const currentLinuxImages = (content: string) => {
  const matches = content.match(LINUX_IMAGE_REGEX);
  if (!matches || matches.length < 3) {
    return {
      amd64: '',
      arm64: '',
    };
  } else {
    return {
      amd64: matches[1],
      arm64: matches[2],
    };
  }
};
