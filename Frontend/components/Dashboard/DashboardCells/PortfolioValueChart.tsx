'use client';

import { mockPortfolioSummary } from '@/mockData';
import { PortfolioSummary } from '@/types/dashboard';
import { Box, Typography } from '@mui/material';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    TooltipContentProps
} from 'recharts';

const PortfolioValueChart = ({portfolioSummary}: {portfolioSummary: PortfolioSummary}) => {


    return (
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart
                data={portfolioSummary.snapshots}
                margin={{left: 20, right: 20}}
            >
                <XAxis 
                    dataKey="date" 
                    ticks={portfolioSummary.snapshots.slice(1, -1).map((snapshot) => snapshot.date)}
                    tickLine={false}
                    minTickGap={30}
                    tick={{ fontFamily: "var(--font-geist-sans)", fill: "var(--text-muted)" }}
                />
                <YAxis 
                    tickCount={6}
                    domain={["auto", "auto"]}
                    tickLine={false}
                    tick={{ fontFamily: "var(--font-geist-sans)", fill: "var(--text-muted)" }}
                    tickFormatter={(value) => `$${value}`}
                />
                <Tooltip content={PortfolioToolTip}/>
                <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                <Area 
                    dataKey="totalValue" 
                    type="monotone"
                    stroke="var(--gains)" 
                    fill="var(--gains)" 
                    fillOpacity={0.2}
                />
            </AreaChart>
        </ResponsiveContainer>
    )
}

const PortfolioToolTip = ({active, label, payload}: TooltipContentProps) => {
    if(active && payload.length) {
        return (
            <Box sx={{ p: "10px", backgroundColor: "var(--surface)", borderRadius: "10px"}}>
                <Typography sx={{ fontWeight: 500, mb: "5px"}}>{label}</Typography>
                <Typography sx={{ fontSize: "0.8rem"}}>Value: <span>{payload[0].value}</span></Typography>
            </Box>
        )
    }
}

export default PortfolioValueChart
