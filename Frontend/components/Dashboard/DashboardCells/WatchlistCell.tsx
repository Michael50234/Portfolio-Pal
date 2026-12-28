import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react'

import style from "./dashboard.module.css"
import { mockWatchList } from '@/mockData';
import { WatchListResponse } from '@/types/dashboard';
import { Box, Button, Typography } from '@mui/material';
import QueryStateWrapper from '../QueryStateWrapper';
import GainLossTypography from '@/components/GainLossTypography';
import { formatCurrency, formatGainLossCurrency, formatGainLossPercent } from '@/utilities/formatting';


const WatchlistCell = ({profileId}: {profileId: string}) => {
    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(4);

    const { data: watchList, isPending, isError, refetch: refetchWatchList} = useQuery({
        queryKey: ["watchList", profileId],
        queryFn: () => fetchWatchList(profileId),
        enabled: !!profileId
    });

    return (
        <Box className={style.dashboardCell} sx={{ gridArea: "watchlist"}}>
            <QueryStateWrapper
                isError={isError}
                isPending={isPending}
                isEmpty={false}
                error={{
                    message: "Failed to stock holdings",
                    action: {
                        action: () => refetchWatchList(),
                        actionMessage: "Reload cash balance data",
                    }
                }}
                empty={{
                    message: "No stocks in watchlist. Add some now by searching stocks and adding them to the watchlist",
                }}
                loadingSkeletion={<Box></Box>}
            >
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        height: "100%",
                        width: "100%",
                        px: "10px",
                        gap: "10px"
                    }}
                >
                    <Typography sx={{ fontSize: "1.2rem", fontWeight: "500"}}>Watchlist Stocks</Typography>
                    <Box
                        sx={{
                            display: "grid",
                            width: "100%",
                            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                            gridAutoRows: "60px",
                            justifyItems: "center",
                            gap: "10px"
                        }}
                    >
                        { watchList ? watchList.stockSnapshots.map((watchlistStock) => 
                            <Box 
                                key={watchlistStock.ticker}
                                sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    backgroundColor: "var(--stock-card)",
                                    width: "100%",
                                    borderRadius: "5px",
                                    p: "10px",
                                    justifyContent: "center"
                                }}
                            >   
                                <Box sx={{ display: "flex"}}>
                                    <Typography sx={{mr: "auto", p: "3px", fontWeight: "600"}}>{watchlistStock.ticker}</Typography>
                                    <Typography>{formatCurrency(watchlistStock.price ?? 0)}</Typography>
                                </Box>
                                <Box sx={{ display: "flex"}}>
                                    <GainLossTypography value={watchlistStock.change ?? 0} sx={{ml: "auto"}}>
                                        {formatGainLossCurrency(watchlistStock.change ?? 0)} ({formatGainLossPercent(watchlistStock.changePct ?? 0)})
                                    </GainLossTypography>
                                </Box>

                            </Box>) : (
                            <Box>
                                <Typography>Failed to load watchlist</Typography>
                                <Button onClick={() => refetchWatchList()}>Reload Watchlist</Button>
                            </Box>)}

                    </Box>
                    <Typography sx={{
                        color: "var(--text-muted)",
                        cursor: "pointer",
                        textAlign: "center",
                        transition: "textDecoration 0.2s linear",
                        "&:hover": {
                            textDecoration: "underline solid black 1px"
                        }
                    }}>View All</Typography>
                </Box>
            </QueryStateWrapper>
        </Box>
    )
}

export default WatchlistCell;

const fetchWatchList = async (profileId: string): Promise<WatchListResponse> => {
  return mockWatchList;
}