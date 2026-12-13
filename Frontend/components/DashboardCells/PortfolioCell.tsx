import React from 'react'
import DashboardCell from './DashboardCell'
import { Box, Button, ButtonGroup, Stack, Typography } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { mockPortfolioSummary } from '@/mockData'
import { PortfolioSummary } from '@/types/dashboard'

const fetchPortfolioSummary = async (profileId: string): Promise<PortfolioSummary> => {
  return mockPortfolioSummary;
}

const PortfolioCell = ({ profileId }: {profileId: string}) => {
    const { data: portfolioSummary, isLoading: isPortfolioSummaryLoading, isPending: isPortfolioSummaryPending, refetch: refetchPortfolioSummary} = useQuery({
        queryKey: ["portfolioSummary", profileId],
        queryFn: () => fetchPortfolioSummary(profileId),
        enabled: !!profileId
    });

    return (
        <Box sx={{ gridArea: "chart", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%", p: "10px", borderRadius: "1px", border: "2px solid var(--border-strong)"}}>
            <DashboardCell 
                isError={false} 
                isLoading={false} 
                isEmpty={false} 
                error={{
                    message: "Failed to load portfolio data",
                    action: {
                        action: () => {},
                        actionMessage: "Retry"
                    }
                }}
                empty={{
                    message: "No data right now. Purchase some stocks to get started."
                }}
            >
                <Stack
                    sx={{
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <Typography><span style={{ fontWeight: "700"}}>Portfolio Value:</span> ${500}</Typography>
                    <Typography>+{"$100 All Time"}</Typography>
                    <Box 
                    component={"img"} 
                    src="https://fastpng.com/images/file/minion-4s-5s-cartoon-plus-iphone-transparent-clipart-minion-cartoon-png-png-download-v8mnybbrnsgtuhq9.png"
                    sx={{
                        height: "350px",
                        width: "600px", 
                        objectFit: "cover"
                    }}
                    />
                    <ButtonGroup variant="text" sx={{p: "10px"}}>
                        <Button>5D</Button>
                        <Button>1M</Button>
                        <Button>6M</Button>
                        <Button>YTD</Button>
                        <Button>1Y</Button>
                        <Button>5Y</Button>
                        <Button>All</Button>
                    </ButtonGroup>
                </Stack>
            </DashboardCell>
        </Box>
    )
}



export default PortfolioCell;
