'use client';

import { Box, Button, ButtonGroup, IconButton, Paper, Stack, Typography } from '@mui/material';
import React, { useState } from 'react'
import { useQuery } from "@tanstack/react-query"

import LoadingSpinner from '@/components/Spinners/LoadingSpinner';
import DashboardCell from '@/components/DashboardCells/DashboardCell';
import PortfolioCell from '@/components/DashboardCells/PortfolioCell';

const page = () => {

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
            p: "20px",
            gap: 2,
            backgroundColor: "var(--surface)",
            display: "grid",
            width: "100%",
            gridAutoRows: "minmax(200px, max-content)",
            alignSelf: "start",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gridTemplateAreas: `
              "chart chart watchlist"
              "movers stats cash"
            `,
            alignItems: "center",
            justifyItems: "center"
          }}
        >
          <PortfolioCell />
          <Box sx={{ gridArea: "watchlist", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"}}>
            WatchList
          </Box>
          <Box sx={{ gridArea: "movers", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"}}>Movers</Box>
          <Box sx={{ gridArea: "stats", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"}}>Daily Stats</Box>
          <Box sx={{ gridArea: "cash", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"  }}>Cash</Box>
        </Box>
      </Box>
  )
};


export default page;
