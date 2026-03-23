import { NextResponse } from "next/server";

const BLS_API_URL = "https://api.bls.gov/publicAPI/v2/timeseries/data/";

// CES0000000001 = Total Nonfarm Employment, Seasonally Adjusted
const SERIES_ID = "CES0000000001";

interface BLSDataPoint {
  year: string;
  period: string;
  periodName: string;
  value: string;
  footnotes: Array<{ code: string; text: string }>;
}

interface BLSResponse {
  status: string;
  responseTime: number;
  message: string[];
  Results?: {
    series: Array<{
      seriesID: string;
      data: BLSDataPoint[];
    }>;
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const currentYear = new Date().getFullYear();
    const startYear = parseInt(searchParams.get("startYear") || "2022", 10);

    // Fetch from prior year to get December, so we can calculate January's change
    const requestBody: Record<string, unknown> = {
      seriesid: [SERIES_ID],
      startyear: (startYear - 1).toString(),
      endyear: currentYear.toString(),
      calculations: true,
    };

    // Add API key if available (increases limit from 25 to 500 queries/day)
    if (process.env.BLS_API_KEY && process.env.BLS_API_KEY !== "your_api_key_here") {
      requestBody.registrationkey = process.env.BLS_API_KEY;
    }

    const response = await fetch(BLS_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error(`BLS API responded with status: ${response.status}`);
    }

    const data: BLSResponse = await response.json();

    if (data.status !== "REQUEST_SUCCEEDED") {
      throw new Error(`BLS API error: ${data.message.join(", ")}`);
    }

    if (!data.Results?.series?.[0]?.data) {
      throw new Error("No data returned from BLS API");
    }

    // BLS returns data in reverse chronological order
    const rawData = data.Results.series[0].data;

    // Sort chronologically and calculate month-over-month change
    const sortedData = [...rawData].sort((a, b) => {
      const dateA = new Date(`${a.year}-${a.period.replace("M", "")}-01`);
      const dateB = new Date(`${b.year}-${b.period.replace("M", "")}-01`);
      return dateA.getTime() - dateB.getTime();
    });

    // Calculate month-over-month job changes (in thousands)
    const jobsData = sortedData.slice(1).map((current, index) => {
      const previous = sortedData[index];
      const change = parseInt(current.value) - parseInt(previous.value);

      return {
        date: `${current.year}-${current.period.replace("M", "").padStart(2, "0")}`,
        month: `${current.periodName.slice(0, 3)} ${current.year}`,
        jobs: change,
        totalEmployment: parseInt(current.value),
      };
    });

    // Filter to only include data from the requested startYear onward
    const filteredData = jobsData.filter((item) => {
      const year = parseInt(item.date.split("-")[0]);
      return year >= startYear;
    });

    return NextResponse.json({
      data: filteredData,
      seriesId: SERIES_ID,
      description: "Monthly change in Total Nonfarm Payroll Employment (thousands)",
      source: "U.S. Bureau of Labor Statistics",
    });
  } catch (error) {
    console.error("BLS API Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch BLS data" },
      { status: 500 }
    );
  }
}
