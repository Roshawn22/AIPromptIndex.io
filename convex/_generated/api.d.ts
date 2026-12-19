/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as assist from "../assist.js";
import type * as collections from "../collections.js";
import type * as events from "../events.js";
import type * as http from "../http.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_moderationPolicy from "../lib/moderationPolicy.js";
import type * as lib_pro from "../lib/pro.js";
import type * as lib_rateLimit from "../lib/rateLimit.js";
import type * as lib_sentry from "../lib/sentry.js";
import type * as lib_typesafe from "../lib/typesafe.js";
import type * as moderation from "../moderation.js";
import type * as pro from "../pro.js";
import type * as submissions from "../submissions.js";
import type * as votes from "../votes.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  assist: typeof assist;
  collections: typeof collections;
  events: typeof events;
  http: typeof http;
  "lib/auth": typeof lib_auth;
  "lib/moderationPolicy": typeof lib_moderationPolicy;
  "lib/pro": typeof lib_pro;
  "lib/rateLimit": typeof lib_rateLimit;
  "lib/sentry": typeof lib_sentry;
  "lib/typesafe": typeof lib_typesafe;
  moderation: typeof moderation;
  pro: typeof pro;
  submissions: typeof submissions;
  votes: typeof votes;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
