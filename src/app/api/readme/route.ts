import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
	const url = request.nextUrl.searchParams.get("url");

	if (!url) {
		return NextResponse.json(
			{ error: "Missing url parameter" },
			{ status: 400 }
		);
	}

	let parsed: URL;
	try {
		parsed = new URL(url);
	} catch {
		return NextResponse.json(
			{ error: "Invalid GitHub URL" },
			{ status: 400 }
		);
	}

	// Only allow https://github.com/<owner>/<repo>
	if (parsed.protocol !== "https:" || parsed.hostname !== "github.com") {
		return NextResponse.json(
			{ error: "Invalid GitHub URL" },
			{ status: 400 }
		);
	}

	const parts = parsed.pathname.split("/").filter(Boolean);
	if (parts.length < 2) {
		return NextResponse.json(
			{ error: "Invalid GitHub URL" },
			{ status: 400 }
		);
	}

	const owner = parts[0];
	const repo = parts[1].replace(/\.git$/, "");
	if (!/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(repo)) {
		return NextResponse.json(
			{ error: "Invalid GitHub URL" },
			{ status: 400 }
		);
	}

	// Try main branch first, fallback to master, and try different casing
	for (const branch of ["main", "master"]) {
		for (const filename of ["README.md", "readme.md"]) {
			try {
				const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filename}`;
				const res = await fetch(rawUrl, {
					next: { revalidate: 3600 }, // Cache for 1 hour
				});

				if (res.ok) {
					const markdown = await res.text();
					return NextResponse.json({ markdown, owner, repo, branch });
				}
			} catch {
				// Continue to next combination
			}
		}
	}

	return NextResponse.json(
		{ error: "README not found" },
		{ status: 404 }
	);
}
