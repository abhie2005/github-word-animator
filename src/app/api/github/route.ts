import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get('username');

  if (!username) {
    return NextResponse.json({ error: 'Username is required' }, { status: 400 });
  }

  try {
    const response = await fetch(`https://github.com/users/${username}/contributions`);
    if (!response.ok) {
      if (response.status === 404) {
          return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      throw new Error('Failed to fetch from GitHub');
    }

    const html = await response.text();
    // GitHub's SVG/HTML has elements like: id="contribution-day-component-0-4" data-date="2025-07-13" data-level="1"
    const regex = /id="contribution-day-component-(\d+)-(\d+)".*?data-level="([0-4])/g;
    const matches = [...html.matchAll(regex)];
    
    // We want a 53x7 grid.
    const grid = Array.from({ length: 7 }, () => new Array(53).fill(0));
    
    let maxCol = 0;
    for (const match of matches) {
        const col = parseInt(match[2], 10);
        if (col > maxCol) maxCol = col;
    }
    
    // If GitHub returns more than 53 columns (col > 52), we shift them so we keep the most recent 53 weeks.
    // If it returns less, they just start from 0.
    const colOffset = maxCol >= 53 ? maxCol - 52 : 0;

    for (const match of matches) {
        const row = parseInt(match[1], 10);
        const col = parseInt(match[2], 10);
        const level = parseInt(match[3], 10);
        
        const targetCol = col - colOffset;
        // Shift columns to the right if there's less than 53 columns so the graph ends on the right edge
        const finalCol = maxCol < 52 ? targetCol + (52 - maxCol) : targetCol;

        if (row >= 0 && row < 7 && finalCol >= 0 && finalCol < 53) {
            grid[row][finalCol] = level;
        }
    }

    // Flatten to 1D array row by row. This exactly matches our CSS grid.
    const levels = grid.flat();

    if (matches.length === 0) {
        throw new Error("No contribution data found");
    }
    
    return NextResponse.json({ levels });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch contribution data' }, { status: 500 });
  }
}
