export function canReadBoard(board,userId){return !board.private||!!userId&&(board.userId===userId||board.members.some(m=>m.userId===userId))}
export function canEditBoard(board,userId){return !!userId&&(board.userId===userId||board.members.some(m=>m.userId===userId))}
