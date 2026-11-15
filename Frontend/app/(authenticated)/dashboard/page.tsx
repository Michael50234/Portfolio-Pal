'use client';

import { Box, Button, ButtonGroup, IconButton, Paper, Stack, Typography } from '@mui/material';
import React, { useState } from 'react'
import { useQuery } from "@tanstack/react-query"

import LoadingSpinner from '@/components/Spinners/LoadingSpinner';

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
            backgroundColor: "var(--surface )",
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
          <Box sx={{ gridArea: "chart", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"}}>
            <Stack
              sx={{
                justifyContent: "center",
                alignItems: "center",
                
              }}
            >
              <Typography>Portfolio Value: ${500}</Typography>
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
              <ButtonGroup variant="text">
                <Button>1D</Button>
                <Button>5D</Button>
                <Button>1M</Button>
                <Button>6M</Button>
                <Button>YTD</Button>
                <Button>1Y</Button>
                <Button>5Y</Button>
                <Button>All</Button>
              </ButtonGroup>
            </Stack>
          </Box>
          <Box sx={{ gridArea: "watchlist", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"}}>Watchlist</Box>
          <Box sx={{ gridArea: "movers", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"}}>Movers</Box>
          <Box sx={{ gridArea: "stats", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"}}>Stats</Box>
          <Box sx={{ gridArea: "cash", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"  }}>Cash</Box>
        </Box>
      </Box>
  )
};


export default page;
