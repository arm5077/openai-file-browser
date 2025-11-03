# OpenAI File Manager

A Next.js application for managing files in OpenAI using the OpenAI File API. Supports CRUD operations, file search, filtering, and preview capabilities.

## Features

- 📁 List all files with search and filtering
- ⬆️ Upload files with purpose selection
- 👁️ View file metadata and details
- 📄 Preview text-based files
- ⬇️ Download file content
- 🗑️ Delete files with confirmation
- 🎯 Project-specific file management

## Setup

1. **Install dependencies:**

```bash
npm install
```

2. **Configure environment variables:**

Create a `.env.local` file in the root directory with your OpenAI credentials:

```bash
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_PROJECT_ID=your_project_id_here
OPENAI_VECTOR_STORE_ID=your_vector_store_id_here
```

**Important**: 
- **API Key**: Get from [OpenAI Platform](https://platform.openai.com/api-keys)
- **Project ID**: Find in your project settings
- **Vector Store ID**: Create a vector store first (see below)

3. **Create a Vector Store:**

You need to create a vector store in OpenAI to store your files. Run:

```bash
npm run create-vector-store
```

This will create a new vector store and output the ID. Copy the ID to your `.env.local` file.

Alternatively, you can create one manually via the OpenAI API or dashboard and add the ID to your `.env.local`.

4. **Validate your setup (optional):**

```bash
npm run validate
```

This will check if your environment variables are properly configured.

5. **Run the development server:**

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

## Usage

### Uploading Files

1. Click the "Upload File" button
2. Drag and drop a file or click to browse
3. Click "Upload to Vector Store"
4. The file is automatically uploaded with `assistants` purpose and added to your vector store

### Managing Files

- **Search**: Use the search bar to filter files by name or ID
- **Filter**: Use the purpose dropdown to filter files by their purpose
- **View Details**: Click the eye icon to see full file metadata
- **Download**: Click the download icon to download the file
- **Preview**: For text-based files, view the content in a preview dialog
- **Delete**: Click the trash icon to delete a file (with confirmation)

## How It Works

### Vector Store Integration

This application automatically integrates with OpenAI's Vector Stores for semantic search:

1. **File Upload**: When you upload a file, it's sent to OpenAI with `assistants` purpose
2. **Vector Store Addition**: The file is automatically added to your configured vector store
3. **Processing**: OpenAI parses, chunks, and embeds your file for semantic search
4. **Ready to Use**: Your files are now searchable by assistants with file search capabilities

### Use with Assistants

Once files are in your vector store, you can attach the vector store to an OpenAI Assistant:

```javascript
const assistant = await openai.beta.assistants.create({
  name: "Document Assistant",
  instructions: "You help users find information in their documents.",
  model: "gpt-4-turbo-preview",
  tools: [{ type: "file_search" }],
  tool_resources: {
    file_search: {
      vector_store_ids: ["your_vector_store_id_here"]
    }
  }
});
```

## Technologies Used

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible UI components
- **OpenAI SDK** - Official OpenAI API client with Vector Stores
- **Lucide Icons** - Beautiful icon library

## API Routes

- `GET /api/files` - List all files
- `POST /api/files` - Upload a file and add to vector store
- `GET /api/files/[id]` - Get file metadata
- `GET /api/files/[id]/content` - Download file content
- `DELETE /api/files/[id]` - Delete a file
- `GET /api/vector-store` - Get vector store information

## Project Structure

```
├── app/
│   ├── api/files/          # API routes for file operations
│   ├── page.tsx            # Main dashboard
│   ├── layout.tsx          # Root layout
│   ├── error.tsx           # Error boundary
│   ├── loading.tsx         # Loading state
│   └── not-found.tsx       # 404 page
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── upload-dialog.tsx   # File upload dialog
│   ├── file-details-dialog.tsx
│   ├── file-preview-dialog.tsx
│   └── delete-confirm-dialog.tsx
├── lib/
│   ├── openai.ts           # OpenAI client configuration
│   └── utils.ts            # Utility functions
└── types/
    └── openai.ts           # TypeScript type definitions
```

## Contributing

Feel free to submit issues and enhancement requests!

## License

MIT
