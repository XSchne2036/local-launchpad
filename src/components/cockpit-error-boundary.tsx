import { Component, type ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export class CockpitErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div role="alert" className="space-y-3 border border-border rounded-md p-4">
          <p className="text-sm text-destructive">Dieser Eintrag konnte nicht angezeigt werden. Die übrigen Einträge bleiben verfügbar.</p>
          <Button variant="outline" size="sm" onClick={() => this.setState({ failed: false })}><RefreshCw /> Erneut anzeigen</Button>
        </div>
      );
    }
    return this.props.children;
  }
}