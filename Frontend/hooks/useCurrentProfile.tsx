import { Profile } from "@/types/api";
import { useQuery } from "@tanstack/react-query";


const getProfileName = async (profileId: string): Promise<string> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/profiles`, {
        method: "GET",
        credentials: "include"
    });

    if(!response.ok) {
        throw new Error("Failed to fetch profile name");
    }

    const data: { profiles: Profile[] }= await response.json();

    const name = data.profiles.find((profile) => profile.id === profileId )?.name;

    if(!name) {
        throw new Error("Failed to fetch profile name");
    }

    return name;
}

export const useCurrentProfile = (profileId: string | undefined) => {
    const { data: profileName, isLoading } = useQuery({
        queryKey: ['profile', profileId],
        queryFn: () => getProfileName(profileId!),
        enabled: !!profileId
    });

    return {
        profileName,
        isLoading
    };
}