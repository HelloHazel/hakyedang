## Marketing Automation Demo

This demo app lets you upload a mock Meta Ads CSV, aggregate deterministic KPI metrics, generate structured marketing insights with OpenAI, and save the final report into a Notion database page.

## Setup

Install dependencies:

```bash
npm install
```

Create a `.env.local` file:

```bash
cp .env.example .env.local
```

Required keys:

```bash
OPENAI_API_KEY=your_openai_key
NOTION_API_KEY=your_notion_integration_key
NOTION_DATABASE_ID=your_notion_database_id
```

## Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Notion Database Setup

Create a Notion database and add these properties with exact names:

- `Name` as `Title`
- `Date Range` as `Rich text`
- `Platform` as `Rich text`
- `Spend` as `Number`
- `Revenue` as `Number`
- `ROAS` as `Number`
- `CTR` as `Number`
- `CPC` as `Number`
- `CPA` as `Number`
- `Top Issue` as `Rich text`
- `Top Action` as `Rich text`
- `Confidence` as `Number`
- `Status` as `Select`

Share the database with your Notion integration, then paste the database ID into `.env.local`.

## Demo Flow

- Load the built-in mock CSV or upload your own file
- Click `Analyze and Save to Notion`
- Review KPI cards, AI insights, and the saved Notion page link
# hakyedang
