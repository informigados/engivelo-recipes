# 🤝 Contributing to Engivelo Recipes

Use English for recipes, skills, and pull requests. Open a
[recipe proposal or bug report](https://github.com/informigados/engivelo-recipes/issues/new/choose)
with the problem, affected area, and how to verify the expected behavior.
Use the [security policy](SECURITY.md) for private vulnerability reports.

## 🧰 Local setup

Follow the [local setup](README.md#quickstart) to install the pinned toolchain
and check the catalog. Use the [reference app verification guide](examples/reference-app/README.md#verification)
to test an executable example.

## 📝 Add or update a recipe

1. Create a branch for the change.
2. Copy the [recipe document](templates/recipe/README.md) and [metadata template](templates/recipe/recipe.json)
   to `recipes/<category>/<id>/`. Choose a globally unique lowercase slug.
3. Document the problem, applicability, prerequisites, versions, risks, contract,
   implementation, checks, acceptance criteria, limitations, and official sources.
   Use synthetic data and record source licensing when reusing material.
4. For an executable example, use `kind: "example"` and supply its local directory
   and exact test command. Add a documented passing run, the versions, and the
   verification date before using `maturity: "tested"`.
5. If a skill helps apply the recipe, copy the [skill template](templates/skill/SKILL.md)
   to `skills/<name>/SKILL.md`, set `skillPath`, and update any local links.
6. Run the recipe's documented checks, then `pnpm build` and `pnpm check`.
   Include the generated files and actual verification results in the pull request.

## 🔍 Review policy

Maintainers verify the documented command from a clean checkout and compare actual
output to the acceptance criteria. Include a passing case and a realistic failure
case for executable recipes. Recipe authors verify the scope, cited sources, and
licensing of additions. Reviewers pay particular attention to changes involving
authorization, tenant isolation, sensitive logging, or billing effects.

Use draft status until the checks pass. Share sanitized logs and synthetic
reproduction data.
