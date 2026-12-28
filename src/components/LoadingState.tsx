export function LoadingState({ label = 'Opening the archive…' }: { label?: string }) {
  return (
    <div className="state-panel" role="status">
      <div className="spinner" />
      <p>{label}</p>
    </div>
  )
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="state-panel error" role="alert">
      <p>{message}</p>
    </div>
  )
}
