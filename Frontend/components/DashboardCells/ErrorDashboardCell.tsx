import { Button, Typography } from '@mui/material'
import React from 'react'

const ErrorDashboardCell = ({message, action: {actionMessage, action}}: {message: string, action: {actionMessage: string, action: () => void }}) => {
  return (
    <React.Fragment>
        <Typography>{message}</Typography>
        <Button onClick={action} variant="text">{actionMessage}</Button>
    </React.Fragment>
  )
}

export default ErrorDashboardCell
