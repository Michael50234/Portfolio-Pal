'use client';

import LoadingSpinner from '@/components/Spinners/LoadingSpinner';
import { Box, Button, TextField, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useState } from 'react'

import { ApiError, Profile } from '@/types/api';

const getProfiles = async (): Promise<Profile[]> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/profiles`, {
        method: "GET",
        credentials: "include"
    });

    if(!response.ok) {
        throw new Error("Failed to fetch profiles");
    }

    const body: { profiles: Profile[] } = await response.json();
    return body.profiles;
}

const createProfile = async (name: string) => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/profiles`, {
        method: "POST",
        headers: {
            'Content-Type': "application/json"
        },
        body: JSON.stringify({
            name: name
        }),
        credentials: "include"
    });

    if(!response.ok) {
        const errorObject: ApiError = await response.json();
        throw new Error(errorObject.message);
    }
}

const ProfilesPage = () => {
    const [name, setName] = useState("");
    const queryClient = useQueryClient();

    const { data: profiles, isLoading, isError } = useQuery({
        queryKey: ["profiles"],
        queryFn: getProfiles
    });

    const { mutate, isPending, error } = useMutation({
        mutationFn: createProfile,
        onSuccess: () => {
            setName("");
            queryClient.invalidateQueries({ queryKey: ["profiles"] });
        }
    });

    return (
        <Box sx={{
            p: "60px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2
        }}>
            <Typography sx={{ fontSize: "1.3rem", fontWeight: 500 }}>Choose a profile</Typography>
            {isLoading && <LoadingSpinner />}
            {isError && <Typography>Failed to load profiles</Typography>}
            {profiles?.length === 0 && <Typography>No profiles yet. Create one to get started.</Typography>}
            {profiles?.map((profile) => (
                <Button key={profile.id} component={Link} href={`/profiles/${profile.id}/dashboard`} variant="outlined">
                    {profile.name}
                </Button>
            ))}
            <Box sx={{ display: "flex", gap: 1 }}>
                <TextField
                    label="Profile name"
                    size="small"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <Button variant="contained" disabled={isPending || !name.trim()} onClick={() => mutate(name)}>Create</Button>
            </Box>
            {error && <Typography color="error">{error.message}</Typography>}
        </Box>
    )
}

export default ProfilesPage
