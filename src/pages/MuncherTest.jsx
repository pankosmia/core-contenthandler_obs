import { Box } from "@mui/material";
import {
  currentProjectContext,
  bcvContext,
  debugContext,
  i18nContext,
  Header,
  AdvancedAppBar,
} from "pankosmia-rcl";
import { useContext, useState, useEffect, useRef } from "react";
import { getJson } from "pankosmia-lib/http";
import { doI18n } from "pankosmia-lib/i18n";
import { enqueueSnackbar } from "notistack";
import OBSViewerMuncher from "../components/obsMuncher/muncher/Viewer/OBSViewerMuncher";
import OBSEditorMuncher from "../components/obsMuncher/muncher/Editor/OBSEditorMuncher";
import SaveOBSButton from "../components/obsMuncher/muncher/Editor/EditorTools/SaveOBSButton";
import { WrapperNav } from "../components/obsMuncher/wrapperMuncher/WrapperNav";
import OBSContext from "../components/obsMuncher/muncher/context/obsContext";
import ObsNavigation from "../components/obsMuncher/wrapperMuncher/ObsNavigation";

export function MuncherTest() {
  const { obs, setObs } = useContext(OBSContext);
  const { bcvRef } = useContext(bcvContext);
  const { currentProjectRef } = useContext(currentProjectContext);
  const { debugRef } = useContext(debugContext);
  const { i18nRef } = useContext(i18nContext);
  const [currentBurrito, setCurrentBurrito] = useState(null);

  // Save button outside the editor
  const editorRef = useRef(null);
  const [modified, setModified] = useState(false);

  useEffect(() => {
    async function getSummary() {
      if (currentProjectRef.current) {
        const projectPath = `${currentProjectRef.current.source}/${currentProjectRef.current.organization}/${currentProjectRef.current.project}`;
        const fullMetadataResponse = await getJson(
          `/api/burrito/metadata/summary/${projectPath}`,
        );
        if (fullMetadataResponse.ok) {
          const entry = fullMetadataResponse.json;
          setCurrentBurrito([projectPath, entry]);
        } else {
          enqueueSnackbar(
            `${doI18n("pages:core-contenthandler_juxta:error", i18nRef.current)}: ${fullMetadataResponse.status}`,
            { variant: "error" },
          );
        }
      }
    }

    getSummary();
  }, [currentProjectRef.current]);

  const metadata = currentBurrito && {
    local_path: currentBurrito[0],
    ...currentBurrito[1],
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <Box>
        <Header
          titleKey={"pages:core-contenthandler_obs:titleMuncherTest"}
          currentId="content"
          requireNet={false}
        />
      </Box>
      <AdvancedAppBar
        navigation={metadata && <ObsNavigation obs={obs} setObs={setObs} />}
      />
      <Box
        sx={{
          paddingLeft: 2,
          paddingTop: 10,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <WrapperNav flavor={"textStories"} obs={obs} setObs={setObs} />
        <SaveOBSButton
          onClick={() => editorRef.current?.save()}
          disabled={!modified}
        />
      </Box>

      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          display: "flex",
          flexDirection: "row",
        }}
      >
        {metadata && (
          <Box sx={{ flex: 1, margin: 2 }}>
            <OBSViewerMuncher
              metadata={metadata}
              bcvRef={bcvRef}
              debugRef={debugRef}
              i18nRef={i18nRef}
              obs={obs}
              setObs={setObs}
            />
          </Box>
        )}

        {metadata && (
          <Box sx={{ flex: 1, margin: 5 }}>
            <OBSEditorMuncher
              ref={editorRef}
              key={metadata.local_path}
              onModifiedChange={setModified}
              showSaveButton={false}
              metadata={metadata}
              debugRef={debugRef}
              i18nRef={i18nRef}
              obs={obs}
              setObs={setObs}
              navigationEnable={false}
            />
          </Box>
        )}
      </Box>
    </Box>
  );
}
