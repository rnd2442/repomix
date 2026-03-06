### Feature Specification: Granular Pattern-Based Compression

**Objective:** To allow users to define specific files that should be compressed (e.g., removing implementation details while keeping signatures) using glob patterns, while preserving the full content of all other included files.

#### 1. Configuration Schema Changes

Currently, `compress` is a boolean located under the `output` property. To support patterns without breaking existing setups, we should allow `compress` to accept either a boolean OR an array of glob patterns. Alternatively, we can introduce a new top-level `compress` object to match the structure of `ignore`.

**Proposed Option (New Top-Level Section):**
This keeps the configuration flat and logical, matching your vision of a sequential pipeline.

```jsonc
{
  // 1. GATHER
  "include": [
    "src/**/*",
    "tests/**/*"
  ],
  // 2. CLEAN UP
  "ignore": {
    "useGitignore": true,
    "customPatterns": ["browser/**/*"]
  },
  // 3. APPLY COMPRESSION
  "compress": {
    "usePatterns": true,
    "patterns": [
      "tests/**/*",       // Compress all tests
      "**/*.config.ts"    // Compress config files
    ]
  },
  "output": {
    // legacy boolean can either be deprecated or act as a master override
    "compress": false 
  }
}

```

#### 2. The Processing Pipeline (Logic Flow)

The file resolution engine should process files in three distinct, sequential phases:

1. **Phase 1: Discovery (`include`)**
* The system resolves all glob patterns listed in the `include` array.
* *Result:* A preliminary Set of file paths (e.g., File A, File B, File C).


2. **Phase 2: Exclusion (`ignore`)**
* The system evaluates the preliminary Set against `ignore` rules (`.gitignore`, `.repomixignore`, and `customPatterns`).
* Any file matching an ignore rule is removed from the Set.
* *Result:* The final Set of files to be written to the output.


3. **Phase 3: Formatting Assessment (`compress`)**
* As the system prepares to read and write the final Set of files to `repomix-output.md`, it checks each file path against the `compress.patterns`.
* **If a file matches a compress pattern:** It is parsed, stripped of its internal implementation (comments, function bodies, etc.), and appended to the output.
* **If a file does NOT match:** It is read and appended to the output in its entirety (full content).



#### 3. Edge Cases & Backward Compatibility

* **Legacy `output.compress` boolean:** If a user has `"output": { "compress": true }`, this should act as a global override. The system should compress *all* files, effectively ignoring the specific `compress.patterns`.
* **Conflict Resolution:** If a file explicitly matches an `include` pattern but also matches a `compress.patterns` rule, it is still included in the final output, just in its compressed form.
* **Empty Patterns:** If `compress.patterns` is an empty array `[]` and the legacy boolean is `false`, no files are compressed.
