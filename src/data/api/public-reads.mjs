// HTTP descriptions shared by the downloadable specification and SDK guides.
export function publicReads({ paths, schemas, ref, query, pathParam, json, error, binaryResponses, currentServerQuery, catalogLocaleQuery }) {
  const string = { type: "string" };
  const integer = { type: "integer" };
  const time = { type: ["integer", "null"], description: "Unix time in milliseconds." };
  const boolean = { type: "boolean" };
  const nullable = { type: ["string", "null"] };
  const tuple = (items) => ({ type: "array", items });
  const map = (additionalProperties = true) => ({ type: "object", additionalProperties });
  const row = (properties, required = Object.keys(properties)) => ({ type: "object", properties, required });
  const oneOf = (...values) => ({ type: "string", enum: values });
  const catalog = "Latest resource API";
  const rankings = "Game records";
  const regional = oneOf("jp", "tw", "en", "kr");
  const server = oneOf("intl", "jp");
  const scopedServer = pathParam("server", "Shared game catalog.", server);
  // Concrete names keep e.g. /stories/views/home-spots distinct from
  // /servers/{server}/{resource} for OpenAPI routers and generated clients.
  // The scoped variants also work for any new views discovered in /catalog.
  const withViews = ["anon-tokyo", "audio", "progression", "stories", "story-assets"];
  const withRelations = ["cards", "comics", "friendships", "live2d", "songs", "stamps", "stickers", "stories", "support-cards", "voices"];
  for (const suffix of ["views/{view}", "views/{view}/{id}", "relations/{relation}/{key}"]) {
    const pattern = "/api/v1/{resource}/" + suffix;
    const operation = paths[pattern];
    delete paths[pattern];
    for (const name of suffix.startsWith("views") ? withViews : withRelations) {
      const id = name.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join("");
      paths[pattern.replace("{resource}", name)] = {
        parameters: operation.parameters.filter(param => param.name !== "resource"),
        get: { ...operation.get, operationId: operation.get.operationId + id },
      };
    }
  }
  const decimal = { type: "string", pattern: "^[1-9][0-9]{0,18}$" };
  const get = (path, operationId, summary, schema, parameters = [], tag = catalog, description) => {
    if (paths[path]) throw new Error("Duplicate HTTP description for " + path);
    const failure = tag === rankings ? json({ anyOf: [ref("GameRecordsError"), ref("Error")] }, "Game data error") : error();
    paths[path] = { get: {
      operationId, tags: [tag], summary, parameters, ...(description ? { description } : {}),
      responses: {
        200: json(schema), 400: failure, 404: failure, 429: failure,
        503: { ...failure, description: tag === rankings ? "The board may still be pending. Honor retryAfter." : "Temporarily unavailable" },
      },
    } };
    return paths[path].get;
  };
  const dual = (suffix, id, title, schema, extra = []) => {
    for (const scoped of [false, true]) {
      const path = "/api/v1/" + (scoped ? "servers/{server}/" : "") + suffix;
      if (!paths[path]) get(path, (scoped ? "getScoped" : "get") + id, title, schema, [scoped ? scopedServer : currentServerQuery, ...extra]);
    }
  };
  const media = { type: "string", format: "uri-reference", description: "Resolve this path against the API origin." };
  const resources = row({
    kind: oneOf("collection", "document"), count: integer, index: media, entity: string,
    views: tuple(string), relations: tuple(string),
  }, ["kind", "count", "index", "views", "relations"]);
  schemas.CatalogManifest = row({ server, resources: map(resources) });
  schemas.ServerList = row({ servers: schemas.ReleaseRegistry.properties.releases });
  schemas.SearchResults = row({ total: integer, kinds: map(integer), hits: tuple(row({
    url: media, kind: string, section: oneOf("catalog", "stories"), title: string, excerpt: string, image: media,
  }, ["url", "kind", "section", "title", "excerpt"])) });
  schemas.ChartAssets = row({ schema: string, identity: row({ server }), files: tuple(string), sources: map(map()) });
  schemas.TeamData = row({
    schema: { const: "haneoka-team-builder-data-v1" }, identity: row({ server }),
    members: map(), snapshots: map(), songs: map(), events: map(),
  });
  get("/api/v1", "discoverApi", "Discover public data, client modules and example requests",
    row({ version: { const: "v1" }, documentation: string, openapi: media, servers: media, catalog: media,
      defaults: map(), examples: map(string), records: map(), embeds: map(string), tools: map() }));
  get("/api/v1/openapi.json", "getOpenApi", "Download the OpenAPI 3.1 description", map());
  get("/api/openapi.json", "getApiSchema", "Download the same description from the site root", map());
  get("/api/v1/tools", "getTools", "Find browser modules, styles and image exports", map());
  get("/api/v1/servers", "listServers", "List available game catalogs", ref("ServerList"));
  dual("catalog", "Catalog", "Find available resources, views and relations", ref("CatalogManifest"));
  dual("catalog/summary", "CatalogSummary", "Read feature availability and counts", ref("CatalogSummary"));
  dual("ui-marks", "UiMarks", "Resolve UI image names", map(media));
  get("/api/v1/servers/{server}/sources/tree", "listMediaFiles", "Browse game media by folder", map(), [scopedServer]);
  get("/api/v1/servers/{server}/sources/{path}", "getMediaFiles", "Find playable and downloadable files",
    row({ server, outputs: tuple(row({ type: nullable, role: nullable, bytes: { type: ["integer", "null"] }, url: media })) }),
    [scopedServer, pathParam("path", "Path from the tree. Encode each path segment separately.")]);
  get("/game-client/{server}/manifest.json", "getGameFiles", "Read the game version and available file names",
    row({ server, schema: string, master: row({ systemVersion: string, tables: tuple(row({ file: string, bytes: integer })) }),
      addressables: row({ platform: string, catalogFile: string, catalogHashFile: string, embeddedCatalogFile: string }), routes: map(string) }), [scopedServer]);
  for (const segment of ["master", "asset/{platform}"]) {
    const master = segment === "master";
    paths["/game-client/{server}/" + segment + "/{filename}"] = {
      parameters: [scopedServer, ...(master ? [] : [pathParam("platform", "Platform from addressables.platform.")]), pathParam("filename", "Game file name.")],
      get: { operationId: master ? "readGameTable" : "readGameAsset", tags: ["Resource servers"],
        summary: master ? "Read one game data table" : "Read a game file", responses: binaryResponses("Game file bytes.") },
    };
  }
  dual("chart-assets", "ChartAssets", "Read artwork and sound descriptors for the chart player", ref("ChartAssets"),
    [query("bandId", { type: "integer", minimum: 0, maximum: 2147483647 }, "Include this band's stage assets.")]);
  dual("song-release-times", "SongDates", "Read the publication times of songs", row({ identity: row({ server }), releases: map() }));
  dual("stamps/textless", "TextlessStamps", "Find supported textless stamp images", row({ schema: string, server, records: tuple(map()) }));
  get("/api/v1/team-builder/{server}", "readTeamBuilderData", "Read the catalog used for team calculation", ref("TeamData"), [scopedServer]);
  get("/api/v1/search", "searchCatalog", "Search all languages of a catalog", ref("SearchResults"), [
    query("q", { type: "string", maxLength: 200 }, "Search terms.", true), currentServerQuery,
    { ...catalogLocaleQuery, description: "Preferred result language. Defaults to en." },
    query("section", oneOf("catalog", "stories"), "Limit results to one section."),
    query("kind", { type: "string", pattern: "^[a-z-]{1,32}$" }, "Pick a key from kinds, for example songs."),
    query("offset", { type: "integer", minimum: 0, maximum: 1000 }, "Skip this many hits."),
    query("limit", { type: "integer", minimum: 1, maximum: 50, default: 20 }, "Maximum hits."),
  ], catalog, "Hits link to canonical site pages. Title and excerpt can include mark tags.");
  const news = paths["/api/v1/announcements"].get;
  const article = paths["/api/v1/announcements/{id}"];
  const language = query("locale", string, "Preferred language tag. Check actualSourceLocale in the response.");
  news.parameters.push(language, query("include", oneOf("body"), "Include available HTML in the list."));
  article.parameters.push(language);
  for (const name of ["AnnouncementSummary", "AnnouncementDetail", "AnnouncementList"]) {
    const entry = schemas[name];
    entry.properties.actualSourceLocale = nullable;
    if (name !== "AnnouncementSummary") entry.properties.requestedLocale = string;
    if (name === "AnnouncementList") {
      entry.properties.availableSourceLocales = tuple(string);
      entry.properties.includesBody = boolean;
    } else {
      entry.properties.html = { type: "string", description: "Optional HTML. Sanitize before inserting into a page." };
      entry.properties.banner = entry.properties.bodyImage = media;
      entry.properties.sourceId = integer;
      entry.properties.sourceRegion = string;
      entry.properties.pinned = boolean;
    }
  }
  schemas.AnnouncementSummary.description = "One game announcement. Times are in seconds. HTML is optional.";
  paths["/api/v1/announcements/media/{server}/{id}/{position}.{ext}"] = {
    parameters: [scopedServer, pathParam("id", "Announcement ID.", decimal), pathParam("position", "Media number.", decimal),
      pathParam("ext", "Use the file extension supplied by the article.")],
    get: { operationId: "getAnnouncementImage", tags: ["Operational announcements"], summary: "Load an announcement image", responses: binaryResponses("Image bytes.") },
  };
  // Ranking IDs can exceed Number.MAX_SAFE_INTEGER. Use decimal strings and keep the
  // exact score when one is present. Timestamp order is independent of UI locale.
  for (const key of ["GameProfileCard", "GameRankingRow", "GameRankingCard", "SongRanking", "EventRanking", "EventTracker"]) {
    delete schemas[key].additionalProperties;
  }
  const tracker = schemas.EventTracker.properties.event.anyOf[1];
  tracker.properties.totalRankingEnabled = boolean;
  tracker.properties.totalRankingStatus = string;
  schemas.EventTracker.properties.serverTimeMs = time;
  schemas.EventTracker.properties.provider = string;
  schemas.GameRecordsError.properties.error.required = ["kind"];
  schemas.GameProfileCard.properties.thumbnailUrls = tuple(media);
  schemas.GameProfileCard.properties.pages = tuple(map());
  Object.assign(schemas.GameRankingRow.properties, { scoreExact: string, point: integer, favoriteMemberExp: integerOrNull(),
    favoriteMemberRank: integerOrNull(), favoriteMemberAwakeCount: integerOrNull() });
  function integerOrNull() { return { type: ["integer", "null"] }; }
  for (const key of ["SongRanking", "EventRanking"]) {
    Object.assign(schemas[key].properties, { provider: string, observedAtMs: time, snapshotId: string });
  }
  schemas.EventArchive = row({ region: regional, serverTimeMs: time, events: tuple(tracker) });
  schemas.RankingWindow = row({
    ...schemas.EventRanking.properties, start: integer, end: integer, maxRank: integerOrNull(), seasonId: string, bandId: string,
  }, ["region", "start", "end", "maxRank", "rows"]);
  schemas.RankingSearch = row({
    region: regional, searchedTo: integer, observedAtMs: time, nextCursor: integerOrNull(), complete: boolean,
    retryAfter: integerOrNull(), profileId: string, query: string, row: { anyOf: [ref("GameRankingRow"), { type: "null" }] },
    matches: tuple(row({ rank: integer, name: string, profileId: nullable, point: integer })),
  }, ["region", "searchedTo"]);
  schemas.LeaguePopulation = row({
    region: regional, seasonId: string, bandId: string, observedAtMs: time, maxRank: integerOrNull(),
    tiers: tuple(row({ threshold: integer, count: integer })),
  });
  schemas.RankTimeline = row({ samples: tuple({ oneOf: [
    row({ atMs: time, score: nullable }), row({ atMs: time, scores: tuple(nullable) }),
  ] }), nextBefore: time });
  const fresh = { lastSuccessfulObservationAtMs: time, ageMs: integerOrNull(), stale: boolean };
  schemas.BoardFreshness = row({ ...fresh, region: regional, serverTimeMs: time, pollAfterSeconds: integer,
    boards: tuple(row({ ...fresh, kind: oneOf("point", "total", "challenge"), challengeId: string, active: boolean })),
  });
  const region = pathParam("region", "Game region. The international catalog covers tw, en and kr.", regional);
  const event = pathParam("eventId", "Decimal event ID from current or archive.", decimal);
  const challenge = pathParam("challengeId", "Challenge ID from the event.", decimal);
  const before = query("before", { type: "integer", minimum: 1 }, "Copy nextBefore from the previous page.");
  const after = query("after", { type: "integer", minimum: 0 }, "Continue from nextCursor.");
  const start = query("start", { type: "integer", minimum: 1, maximum: 999999999, default: 1 }, "First rank, inclusive.");
  const lookup = [query("query", { ...string, maxLength: 100 }, "Player name or ID. Use this or profileId."),
    query("profileId", decimal, "Look up one profile in this board."), after,
    query("partial", oneOf("1"), "Return currently available matches. Only for query.")];
  const records = (version, path, id, description, schema, params = [], detail) =>
    get("/api/" + version + "/game/records/{region}/" + path, id, description, schema, [region, ...params], rankings, detail);
  const eventRoot = "events/{eventId}/";
  const arena = "arena/seasons/{seasonId}/leagues/{bandId}/";
  const league = [pathParam("seasonId", "Arena season ID.", decimal), pathParam("bandId", "League band ID.", decimal)];
  records("v1", "songs/{musicId}/ranking", "getSongRanking", "Read a song leaderboard", ref("SongRanking"), [pathParam("musicId", "Song ID.", decimal)]);
  records("v1", "events/current", "getCurrentEvent", "Find the current event and challenges", ref("EventTracker"));
  records("v1", "events/archive", "getEventArchive", "List past and current events", ref("EventArchive"));
  records("v1", eventRoot + "latest", "getEventPoints", "Read the event point standings", ref("EventRanking"), [event]);
  records("v1", eventRoot + "points/ranking", "getEventPointRanks", "Read a window of the event point board", ref("RankingWindow"), [event, start]);
  records("v1", eventRoot + "points/search", "searchEventPointRanks", "Find players on the event point board", ref("RankingSearch"), [event, ...lookup]);
  records("v1", arena + "ranking", "getArenaRanking", "Read league standings", ref("RankingWindow"), [...league, start]);
  records("v1", arena + "population", "getArenaPopulation", "Count players by point threshold", ref("LeaguePopulation"),
    [...league, { ...query("thresholds", { type: "array", items: { type: "integer", minimum: 0, maximum: 999999999 }, minItems: 1, maxItems: 32, uniqueItems: true },
      "Strictly ascending point thresholds, separated by commas.", true), explode: false }]);
  records("v1", arena + "search", "searchArena", "Find players on a league board", ref("RankingSearch"), [...league, ...lookup]);
  records("v1", arena + "timeline", "getArenaTimeline", "Read league cutoffs or player history", map(),
    [...league, query("profileId", decimal, "Player in the selected region."), query("query", { ...string, maxLength: 40 }, "Player name."),
      query("detail", oneOf("lineups", "tiers"), "Lineups or tier distribution.")], "Send at most one of profileId, query or detail.");
  records("v2", "status", "getRankingStatus", "Check the freshness of event boards", ref("BoardFreshness"));
  records("v2", "events/current", "getCurrentEventV2", "Read the current event and challenges", ref("EventTracker"));
  records("v2", "events/archive", "getEventArchiveV2", "Read the event archive", ref("EventArchive"));
  records("v2", eventRoot + "latest", "getEventPointsV2", "Read the latest event point standings", ref("EventRanking"), [event]);
  for (const [board, title, label, params] of [
    ["total", "Total", "total scores", [event]], ["points", "Points", "event points", [event]],
    ["challenges/{challengeId}", "Challenge", "challenge scores", [event, challenge]],
  ]) {
    records("v2", eventRoot + board + "/timeline", "get" + title + "Timeline", "Read rank history for " + label,
      ref("RankTimeline"), [...params,
        query("rank", { type: "integer", minimum: 1, maximum: board === "points" ? 999999999 : 100 }, "One-based rank."),
        query("milestones", oneOf("1"), "Scores for ranks 1 through 10, then 20 through 100 in steps of ten."), before,
      ], "Supply either rank or milestones=1. Scores are decimal strings. Use nextBefore to continue until it is null.");
    if (board === "points") continue;
    for (const version of ["v1", "v2"]) {
      for (const segment of ["latest", "ranking"]) {
        records(version, eventRoot + board + "/" + segment, "get" + title + (segment === "latest" ? "Latest" : "Ranking") + version.toUpperCase(),
          "Read the latest " + label, ref("EventRanking"), params);
      }
    }
    records("v2", eventRoot + board + "/history", "get" + title + "Observations", "Read recorded " + label,
      row({ region: regional, eventId: string, observations: tuple(map()), nextCursor: integerOrNull() }), [...params, after]);
    records("v1", eventRoot + (board === "total" ? "" : board + "/") + "history", "get" + title + "History", "Read saved event snapshots", map(),
      [...params, ...["snapshot", "before"].map(name => query(name, { type: "string", pattern: "^[a-f0-9]{64}$" }, "Opaque history token."))],
      "Omit both selectors for the latest page or pass exactly one saved snapshot or before token.");
  }
  const provider = "Provider APIs";
  const sekai = "/api/v1/sekai/{region}/";
  const sekaiRegion = pathParam("region", "Project SEKAI game region.", oneOf("jp", "en", "tw", "cn", "kr"));
  for (const [path, action, label, params] of [
    ["songs", "Songs", "songs", []], ["bands", "Bands", "units", []],
    ["songs/{id}", "Song", "song details", [pathParam("id", "Song number.", decimal)]],
    ["stories/{key}", "Story", "story index or episode", [pathParam("key", "A section such as event, or the section and story ID separated by a dot.")]],
    ["live2d", "Models", "models", [query("id", { ...tuple(string), maxItems: 64 }, "Repeat for the selected models.")]],
    ["live2d-model/{model}.model3.json", "Model", "model data", [pathParam("model", "Model ID.")]],
  ]) get(sekai + path, "getSekai" + action, "Read Project SEKAI " + label, map(), [sekaiRegion, ...params], provider);
  for (const segment of ["media", "live2d-file", "live2d-expression"]) {
    paths[sekai + segment + "/{path}"] = { parameters: [sekaiRegion, pathParam("path", "Use the path returned by the provider.")],
      get: { operationId: "readSekai" + segment.split("-").map(p => p[0].toUpperCase() + p.slice(1)).join(""),
        tags: [provider], summary: "Read a Project SEKAI " + segment + " file", responses: binaryResponses("Provider file.") } };
  }
}
