import { IconButton } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";

/**
 * Presentational save button.
 * Usable inside the editor or anywhere in a consumer app:
 *   <SaveOBSButton onClick={() => editorRef.current?.save()} disabled={!modified} />
 */
function SaveOBSButton({ onClick, disabled = false, ...props }) {
  return (
    <IconButton
      onClick={() => {
        onClick?.();
      }}
      disabled={disabled}
      sx={{ color: "primary.main", transition: "color 0.3s ease" }}
      {...props}
    >
      <SaveIcon />
    </IconButton>
  );
}

export default SaveOBSButton;
