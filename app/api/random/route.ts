import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Site from '@/lib/models/siteModel';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');
    const year = searchParams.get('year');

    const filter: any = { isApproved: true };
    if (category) {
      // "Interactive,Game" matches either category
      filter.category = { $in: category.split(',').map((c) => c.trim()) };
    }
    if (year) {
      filter.year = parseInt(year);
    }

    // One round trip instead of countDocuments + skip
    const [site] = await Site.aggregate([{ $match: filter }, { $sample: { size: 1 } }]);

    if (!site) {
      return NextResponse.json(
        { error: 'No approved sites available' },
        { status: 404 }
      );
    }

    return NextResponse.json(site, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Error fetching random site:', error);
    return NextResponse.json(
      { error: 'Failed to fetch random site' },
      { status: 500 }
    );
  }
}
