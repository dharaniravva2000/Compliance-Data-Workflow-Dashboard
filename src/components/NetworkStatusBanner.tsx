type NetworkStatusBannerProps = {
  isOnline: boolean
}

export const NetworkStatusBanner = ({ isOnline }: NetworkStatusBannerProps) => {
  if (isOnline) return null

  return (
    <div className="network-banner" role="status" aria-live="polite">
      You are offline. Updates will sync when the connection is restored.
    </div>
  )
}
