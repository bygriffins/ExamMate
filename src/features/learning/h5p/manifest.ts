export interface H5PLibraryDependency {
  machineName: string;
  majorVersion: number;
  minorVersion: number;
}

export interface H5PManifest {
  title: string;
  language: string;
  mainLibrary: string;
  embedTypes: Array<'div' | 'iframe'>;
  preloadedDependencies: H5PLibraryDependency[];
}

export interface H5PManifestValidation {
  valid: boolean;
  manifest?: H5PManifest;
  errors: string[];
}

const LIBRARY_NAME = /^H5P\.[A-Za-z0-9_.-]{1,100}$/;
const LANGUAGE = /^[a-z]{2,3}(?:-[A-Z]{2})?$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Validate only the small manifest surface ExamMate needs before a separate
 * archive scanner and content-review pipeline are implemented.
 *
 * This is NOT a ZIP extractor, malware scanner, HTML sanitizer or permission
 * boundary. Never render an uploaded package merely because this function
 * accepts its manifest.
 */
export function validateH5PManifest(value: unknown): H5PManifestValidation {
  const errors: string[] = [];
  if (!isRecord(value)) return { valid: false, errors: ['Manifest must be a JSON object.'] };

  const title = typeof value.title === 'string' ? value.title.trim() : '';
  const language = typeof value.language === 'string' ? value.language : '';
  const mainLibrary = typeof value.mainLibrary === 'string' ? value.mainLibrary : '';

  if (!title || title.length > 120) errors.push('Title must contain 1 to 120 characters.');
  if (!LANGUAGE.test(language)) errors.push('Language code is invalid.');
  if (!LIBRARY_NAME.test(mainLibrary)) errors.push('Main library identifier is invalid.');

  const rawEmbedTypes = value.embedTypes;
  const embedTypes: Array<'div' | 'iframe'> = [];
  if (!Array.isArray(rawEmbedTypes) || rawEmbedTypes.length < 1 || rawEmbedTypes.length > 2) {
    errors.push('Embed types must contain one or two supported values.');
  } else {
    for (const entry of rawEmbedTypes) {
      if (entry !== 'div' && entry !== 'iframe') errors.push('Unsupported embed type.');
      else if (!embedTypes.includes(entry)) embedTypes.push(entry);
    }
  }

  const dependencies: H5PLibraryDependency[] = [];
  const rawDependencies = value.preloadedDependencies;
  if (!Array.isArray(rawDependencies) || rawDependencies.length > 200) {
    errors.push('Preloaded dependencies must be an array of no more than 200 entries.');
  } else {
    const seen = new Set<string>();
    for (const raw of rawDependencies) {
      if (!isRecord(raw)) {
        errors.push('A preloaded dependency is malformed.');
        continue;
      }
      const machineName = typeof raw.machineName === 'string' ? raw.machineName : '';
      const majorVersion = raw.majorVersion;
      const minorVersion = raw.minorVersion;
      const key = `${machineName}/${String(majorVersion)}.${String(minorVersion)}`;
      if (!LIBRARY_NAME.test(machineName)
        || !Number.isInteger(majorVersion) || (majorVersion as number) < 1
        || !Number.isInteger(minorVersion) || (minorVersion as number) < 0
        || seen.has(key)) {
        errors.push('A preloaded dependency has an invalid or duplicate identity.');
        continue;
      }
      seen.add(key);
      dependencies.push({ machineName, majorVersion: majorVersion as number, minorVersion: minorVersion as number });
    }
  }

  if (errors.length) return { valid: false, errors };
  return {
    valid: true,
    manifest: { title, language, mainLibrary, embedTypes, preloadedDependencies: dependencies },
    errors: [],
  };
}
