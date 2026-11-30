export interface NityaBlock {
  kind: 'heading' | 'verse' | 'closing';
  lines: string[];
  n?: number;
  marked?: boolean;
  lang?: 'sa';
}

export interface NityaSection {
  id: string;
  title: string;
  titleTa: string;
  page: number;
  invocation: string[];
  blocks: NityaBlock[];
}

export interface NityaSource {
  title: string;
  preparedBy: string;
  site: string;
  url: string;
  pages: number;
}

export interface NityaData {
  source: NityaSource;
  sections: NityaSection[];
}

export interface NityaIndexEntry {
  id: string;
  title: string;
  titleTa: string;
  verses: number;
}

let cache: Promise<Map<string, NityaSection>> | null = null;

export const loadNityaSections = () => {
  if (!cache) {
    cache = import('@/data/nityanusandhanam.json')
      .then((mod) => new Map((mod.default as unknown as NityaData).sections.map((section) => [section.id, section])))
      .catch((err) => {
        cache = null;
        throw err;
      });
  }
  return cache;
};
