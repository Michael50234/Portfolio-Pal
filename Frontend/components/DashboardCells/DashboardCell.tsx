import { Box } from '@mui/material'
import React from 'react'
import LoadingSpinner from '../Spinners/LoadingSpinner'
import ErrorDashboardCell from './ErrorDashboardCell'
import LoadingSpinner2 from '../Spinners/LoadingSpinner2'
import EmptyDashboardCell from './EmptyDashboardCell'

type DashBoardCell = { 
    isError: boolean, 
    isLoading: boolean, 
    isEmpty: boolean, 
    error: { 
        message: string,
        action: {
            action: () => void
            actionMessage: string
        }
    } 
    empty: {
        message: string,
        action?: {
            actionMessage: string,
            action: () => void
        }
    },
    children: React.ReactElement
}

const DashboardCell = ({isError, isLoading, isEmpty, error, empty, children}: DashBoardCell) => {
    if(isLoading) {
        return <LoadingSpinner2 />
    } else if (isError) {
        return <ErrorDashboardCell message={error.message} action={error.action}/>
    } else if (isEmpty) {
        return <EmptyDashboardCell message={empty.message} />
    } else {
        return <React.Fragment>{children}</React.Fragment>
    }
}

export default DashboardCell
