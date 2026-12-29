import * as v from "valibot";

export const GOAL_SCHEMA = v.required(
    v.object({
        name: v.pipe(v.string(),v.nonEmpty("Goal name cannot be empty")),
        targetHours: v.pipe(
            v.union([v.pipe(v.string(), v.nonEmpty("Target hours cannot be empty")), v.pipe(v.number(), v.finite())]),
            v.toNumber(),
            v.finite()
        ),

        id: v.optional(v.pipe(v.string(), v.nonEmpty()), () => crypto.randomUUID()),
        timeSpent: v.optional(v.pipe(v.number(),v.finite()), 0)
    }),
    ["name", "targetHours"]
);

export type Goal = v.InferOutput<typeof GOAL_SCHEMA>;
export type GoalIssues = v.FlatErrors<typeof GOAL_SCHEMA>["nested"]
