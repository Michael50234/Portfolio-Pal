import React, { useState } from 'react'
import { Box, Pagination, Stack, Typography } from '@mui/material';

import style from "./dashboard.module.css";
import { Holding } from '@/types/dashboard';
import { mockHoldings } from '@/mockData';
import { useQuery } from '@tanstack/react-query';
import QueryStateWrapper from '../QueryStateWrapper';
import GainLossTypography from '@/components/GainLossTypography';
import { formatGainLossCurrency, formatGainLossPercent } from '@/utilities/formatting';


const HoldingsCell = ({profileId}: {profileId: string}) => {
    const [holdingsPage, setHoldingsPage] = useState(1);
    // For now we will only allow 4 rowsPerPage
    const [rowsPerPage, setRowsPerPage] = useState(4);

    const { data: holdingsData, isPending, isError, refetch: refetchHoldings } = useQuery({
        queryKey: [`holdings: ${holdingsPage}`, profileId],
        queryFn: () => fetchHoldings(profileId, holdingsPage),
        enabled: !!profileId
    });

    return (
        <Box
            className={style.dashboardCell}
            sx={{ 
                gridArea: "holdings", 
            }}
        >
            <QueryStateWrapper
                isError={isError}
                isPending={isPending}
                isEmpty={false}
                error={{
                    message: "Failed to stock holdings",
                    action: {
                        action: () => refetchHoldings(),
                        actionMessage: "Retry loadings the holdings",
                    }
                }}
                empty={{
                    message: "Profile has no holdings. Buy some stocks to get started.",
                }}
                loadingSkeletion={<Box></Box>}
            >
                <Box 
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "15px",
                        px: "10px"
                    }}
                >
                    <Typography sx={{ fontWeight: 600, fontSize: "1.2rem"}}>Holdings</Typography>
                    <Stack spacing={2}> 
                        {(holdingsData ? holdingsData.holdings : []).map((holding) => {
                            return (
                            <Box key={holding.ticker}
                                sx={{ 
                                backgroundColor: "var(--stock-card)", 
                                borderRadius: "3px",
                                padding: "10px", 
                                display: "grid", 
                                gridTemplateColumns: "repeat(2, minmax(20px, 1fr))",
                                gridAutoRows: "minmax(10px, 1fr)",
                                gridTemplateAreas: `
                                    "name value"
                                    "shares gain"
                                `,
                                rowGap: "5px",
                                columnGap: "20px"
                                }}
                            >
                                <Typography sx={{gridArea: "name", display: "flex", fontSize: "1.1rem"}}>
                                    <span style={{ fontWeight: 600, marginRight: "3px" }}>{holding.ticker}</span> 
                                    (<span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"}}>{holding.name}</span>)
                                </Typography>
                                <Typography sx={{gridArea: "shares", fontSize: "0.9rem", color: "var(--text-muted)"}}>{holding.shares} shares</Typography>
                                <Typography sx={{gridArea: "value"}}>{holding.value ? `${formatGainLossCurrency(holding.value)}` : "Value Not Available"}</Typography>
                                {holding.gain ? (
                                    <GainLossTypography value={holding.gain} sx={{gridArea: "gain", fontSize: "0.9rem"}}>
                                        {`${formatGainLossCurrency(holding.gain)} (${formatGainLossPercent(holding.gainPct ?? 0)})`}
                                    </GainLossTypography>
                                ) : (
                                    <Typography sx={{gridArea: "gain", fontSize: "0.9rem", color: "var(--text-muted)"}}>No gain available</Typography>
                                )}
                            </Box>
                            )
                        })}
                        <Pagination sx={{alignSelf: "center"}} page={holdingsPage} onChange={(_, newPage) => {setHoldingsPage(newPage)}} count={Math.ceil((holdingsData?.total ?? 0) / rowsPerPage)} variant="outlined" shape="rounded" />
                    </Stack>
                </Box>
            </QueryStateWrapper>
        </Box>
    )
}

const fetchHoldings = async (profileId: string, holdingsPage: number): Promise<{holdings: Holding[], total: number}> => {
    return mockHoldings;
}

export default HoldingsCell
