# Little Mawk Server

[![CI](https://github.com/sineadmcl13/little-mawk-server/actions/workflows/ci.yml/badge.svg)](https://github.com/sineadmcl13/little-mawk-server/actions/workflows/ci.yml)

A small mock REST server for testing. You describe the responses you want in a JSON rules file, and the server answers matching requests with that status code and body. No code changes, no redeploying a stub service.

I built it to stand in for downstream APIs during local development and integration tests, where spinning up the real service is slow or impossible.

## How it works

1. On startup the rules in `config/rules.json` are validated against a JSON Schema (`jsonschema`).
2. Valid rules are turned into rules for [json-rules-engine](https://github.com/CacheControl/json-rules-engine).
3. Each incoming `GET` request is evaluated against the rules. The first matching rule's response is returned.
4. If no rule matches, the server returns `500` with a message saying so. If the rules file is invalid, every request gets a `500` explaining that the rules failed to parse, and the validation errors are logged.

Requests and rule matches are logged with Winston (console and `.logs/littlemawk.log`), with access logs from Morgan.

## Quick start

Requires Node 20 or later.

```sh
git clone https://github.com/sineadmcl13/little-mawk-server.git
cd little-mawk-server
npm install
cp examples/rules.json config/rules.json
npm start
```

Then:

```sh
$ curl -i localhost:8080/users/42
HTTP/1.1 200 OK
{"id":42,"name":"Ada Lovelace"}

$ curl -i localhost:8080/espresso
HTTP/1.1 418 I'm a Teapot
I'm a teapot

$ curl -i localhost:8080/nope
HTTP/1.1 500 Internal Server Error
No matching rule found for /nope
```

Set `PORT` to listen on something other than 8080.

### With Docker

```sh
docker build -t little-mawk-server .
docker run -p 8080:8080 -v "$PWD/config/rules.json:/app/config/rules.json" little-mawk-server
```

## Writing rules

```json
{
  "rules": [
    {
      "ruleName": "getUser",
      "request": {
        "all": [
          { "compare": "endpoint", "operator": "equal", "value": "/users/42" }
        ]
      },
      "response": {
        "code": 200,
        "body": { "id": 42, "name": "Ada Lovelace" }
      }
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `ruleName` | Name used in the logs |
| `request.all` / `request.any` | Conditions that must all match, or at least one |
| `compare` | What to compare. Currently `endpoint` (the request path) |
| `operator` | How to compare. Currently `equal` |
| `response.code` | HTTP status code to return |
| `response.body` | A string, or a JSON object or array |

## Tests

```sh
npm test
```

Mocha, Chai, Sinon and Supertest cover the rule validator, the rules engine and the HTTP routes. CI runs them on Node 20, 22 and 24 for every push and pull request.

## Roadmap

- Match on HTTP method, query parameters, headers and request body
- More operators (`contains`, regex)
- Reload rules without restarting
- Response delays, to test timeouts
