import * as anchor from "@coral-xyz/anchor";
import { Program, AnchorProvider, web3 } from "@coral-xyz/anchor";
import { PublicKey, Keypair, Connection } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";
import * as idl from "./idl.json";

const programId = new PublicKey("HoopbetXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX");

export class HoopbetClient {
  program: Program;
  provider: AnchorProvider;

  constructor(connection: Connection, wallet: any) {
    this.provider = new AnchorProvider(connection, wallet, {});
    this.program = new Program(idl as any, programId, this.provider);
  }

  async initializeMatchEscrow(
    matchId: string,
    playerA: PublicKey,
    playerB: PublicKey,
    admin: PublicKey
  ) {
    const [escrowPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("escrow"), Buffer.from(matchId)],
      programId
    );

    const tx = await this.program.methods
      .initializeMatchEscrow(matchId, playerA, playerB, admin)
      .accounts({
        admin: this.provider.wallet.publicKey,
        escrow: escrowPda,
        systemProgram: web3.SystemProgram.programId,
      })
      .rpc();

    return { escrow: escrowPda, tx };
  }

  async placeBet(
    matchId: string,
    amount: number,
    playerChoice: "A" | "B",
    userTokenAccount: PublicKey,
    escrowTokenAccount: PublicKey
  ) {
    const [escrowPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("escrow"), Buffer.from(matchId)],
      programId
    );

    const playerChoiceEnum =
      playerChoice === "A"
        ? { playerA: {} }
        : { playerB: {} };

    const tx = await this.program.methods
      .placeBet(new anchor.BN(amount), playerChoiceEnum)
      .accounts({
        user: this.provider.wallet.publicKey,
        escrow: escrowPda,
        userTokenAccount,
        escrowTokenAccount,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .rpc();

    return tx;
  }

  async resolveMatch(
    matchId: string,
    winner: "A" | "B",
    platformFeeBps: number,
    escrowTokenAccount: PublicKey,
    adminFeeAccount: PublicKey
  ) {
    const [escrowPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("escrow"), Buffer.from(matchId)],
      programId
    );

    const winnerEnum = winner === "A" ? { playerA: {} } : { playerB: {} };

    const tx = await this.program.methods
      .resolveMatch(winnerEnum, platformFeeBps)
      .accounts({
        admin: this.provider.wallet.publicKey,
        escrow: escrowPda,
        escrowTokenAccount,
        adminFeeAccount,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .rpc();

    return tx;
  }

  async claimPayout(
    matchId: string,
    amountWon: number,
    userTokenAccount: PublicKey,
    escrowTokenAccount: PublicKey
  ) {
    const [escrowPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("escrow"), Buffer.from(matchId)],
      programId
    );

    const tx = await this.program.methods
      .claimPayout(new anchor.BN(amountWon))
      .accounts({
        user: this.provider.wallet.publicKey,
        escrow: escrowPda,
        userTokenAccount,
        escrowTokenAccount,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .rpc();

    return tx;
  }

  async getEscrowState(matchId: string) {
    const [escrowPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("escrow"), Buffer.from(matchId)],
      programId
    );

    const escrow = await this.program.account.matchEscrow.fetch(escrowPda);
    return escrow;
  }
}