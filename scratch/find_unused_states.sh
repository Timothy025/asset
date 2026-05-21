#!/bin/bash
FILE=$1
while read -r line; do
  VAR=$(echo "$line" | sed -E 's/.*const \[([^,]+),.*/\1/' | xargs)
  SETTER=$(echo "$line" | sed -E 's/.*const \[[^,]+, ([^\]]+)\].*/\1/' | xargs)
  
  COUNT_VAR=$(grep -w "$VAR" "$FILE" | wc -l | xargs)
  COUNT_SETTER=$(grep -w "$SETTER" "$FILE" | wc -l | xargs)
  
  if [ "$COUNT_VAR" -le 1 ]; then
    echo "UNUSED VAR: $VAR in $FILE"
  fi
  if [ "$COUNT_SETTER" -le 1 ]; then
    echo "UNUSED SETTER: $SETTER in $FILE"
  fi
done < <(grep "const \[" "$FILE" | grep "useState")
