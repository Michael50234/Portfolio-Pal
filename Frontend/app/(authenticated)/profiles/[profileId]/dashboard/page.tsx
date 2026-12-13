'use client';

import { Box, Button, ButtonGroup, IconButton, Paper, Stack, Typography } from '@mui/material';
import React, { useState } from 'react'
import { useQuery } from "@tanstack/react-query"

import LoadingSpinner from '@/components/Spinners/LoadingSpinner';
import DashboardCell from '@/components/DashboardCells/DashboardCell';
import PortfolioCell from '@/components/DashboardCells/PortfolioCell';
import { useParams } from 'next/navigation';
import { mockCash, mockHoldings, mockPortfolioSummary, mockTopMovers, mockWatchList } from '@/mockData';
import { CashBalance, Holding, PortfolioSummary, TopMovers, WatchListResponse } from '@/types/dashboard';

const fetchHoldings = async (profileId: string): Promise<Holding[]> => {
  return mockHoldings.holdings;
}

const fetchCashBalance = async (profileId: string): Promise<CashBalance> => {
  return mockCash;
}

const fetchTopMovers = async (profileId: string): Promise<TopMovers> => {
  return mockTopMovers;
}

const fetchWatchList = async (profileId: string): Promise<WatchListResponse> => {
  return mockWatchList;
}

const page = () => {
  const { profileId } = useParams<{ profileId: string }>();

  const { data: holdings, isLoading: isHoldingsLoading, isPending, isPending: isHoldingsPending, refetch: refetchHoldings } = useQuery({
    queryKey: ["holdings", profileId],
    queryFn: () => fetchHoldings(profileId),
    enabled: !!profileId
  });

  const { data: cashBalance, isLoading: isCashBalanceLoading, isPending: isCashBalancePending, refetch: refetchCashBalance } = useQuery({
    queryKey: ["cashBalance", profileId],
    queryFn: () => fetchCashBalance(profileId),
    enabled: !!profileId
  });

  const { data: topMovers, isLoading: isTopMoversLoading, isPending: isTopMoversPending, refetch: refetchTopMovers} = useQuery({
    queryKey: ["topMovers", profileId], 
    queryFn: () => fetchTopMovers(profileId),
    enabled: !!profileId
  });

  const { data: watchList, isLoading: isWatchListLoading, isPending: isWatchListPending, refetch: refetchWatchList} = useQuery({
    queryKey: ["watchList", profileId],
    queryFn: () => fetchWatchList(profileId),
    enabled: !!!profileId
  });

  return (
      <Box 
        sx={{
          flexDirection: "column",
          minHeight: "calc(100vh - 64px) ",
          mx: "100px",
          display: "flex",
          justifyContent: "center"
        }}
      >
        <Button sx={{ mr: "auto"}}>Reload</Button>
        <Box
          sx={{
            borderRadius: "10px",
          p: "10px",
            gap: 2,
            backgroundColor: "var(--surface)",
            display: "grid",
            width: "100%",
            gridAutoRows: "minmax(200px, max-content)",
            alignSelf: "start",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gridTemplateAreas: `
              "chart chart holdings"
              "watchlist movers cash"
            `,
            alignItems: "center",
            justifyItems: "center"
          }}
        >
          <PortfolioCell profileId={profileId}/>
          <Box 
            sx={{ 
              gridArea: "holdings", 
              backgroundColor: "var(--surface-sunken)", 
              height: "100%", 
              width: "100%", 
              display: "flex", 
              flexDirection: "column",
              alignItems: "center",
              padding: "20px",
              gap: 1
            }}>
              <Typography sx={{ fontWeight: 600}} variant="h6">Holdings</Typography>
              <Stack spacing={2}> 
                { (holdings ?? []).map((holding) => {
                  return (
                    <Box key={holding.ticker}
                      sx={{ 
                        backgroundColor: "var(--stock-card)", 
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
                      <Typography sx={{gridArea: "value"}}>{holding.value ? `$${holding.value}` : "Value Not Available"}</Typography>
                      <Typography sx={{gridArea: "gain", fontSize: "0.9rem", color: "var(--text-muted)"}}>{holding.gain ? `$${holding.gain} (${holding.gainPct}%)` : "No gain available"}</Typography>
                    </Box>
                  )

                })}
              </Stack>
          </Box>
          <Box sx={{ gridArea: "watchlist", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"}}>Watchlist</Box>
          <Box sx={{ gridArea: "movers", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"}}>Movers</Box>
          <Box sx={{ gridArea: "cash", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"  }}>Cash</Box>
        </Box>
      </Box>
  )
};


export default page;
