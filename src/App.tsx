import { Suspense, useCallback, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";

import axios from "axios";
import { toast } from "./components/ui/use-toast";
import { PrivateRoutes } from "./routes";
import { IIPInfoResponse } from "./lib/types/IGeolocation";
import { useLogStore } from "./zustand/stores/logStore";
import { extractServerErrorMessage } from "./lib/stringHelpers";

const App = () => {
  const queryClient = new QueryClient();

  const { logsParameter, setLogsParameter } = useLogStore();

  const renderRoutes = () => {
    return <PrivateRoutes />;
  };

  const fetchData = useCallback(async () => {
    try {
      await axios
        .get<IIPInfoResponse>("https://ipapi.co/json/")
        .then((response) => {
          setLogsParameter(response.data);
        });
    } catch (error: any) {
      // eslint-disable-next-line no-console
      const { message } = extractServerErrorMessage(error);
      toast({
        variant: "destructive",
        title: "Something went wrong",
        description: message || "error fetching location",
      });
    }
  }, []);

  useEffect(() => {
    if (!logsParameter) {
      fetchData();
    }
  }, [logsParameter]);

  return (
    <Suspense fallback={null}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route path="*" element={renderRoutes()} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </Suspense>
  );
};

export default App;

