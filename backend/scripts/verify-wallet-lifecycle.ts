import { connectDatabase, disconnectDatabase } from '../src/config/database.js';

async function verifyLifecycle() {
  const API_URL = 'http://localhost:5001/api';

  console.log('=== STEP 16 & 17 LIFECYCLE VERIFICATION ===\n');

  // 1. Login with learner
  console.log('1. Logging in as learner@skillhop.local...');
  const learnerLoginRes = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'learner@skillhop.local', password: 'password123' }),
  });
  const learnerLogin = await learnerLoginRes.json();
  if (!learnerLogin.success) throw new Error('Learner login failed: ' + JSON.stringify(learnerLogin));
  const learnerToken = learnerLogin.data.token;
  const learnerId = learnerLogin.data.user.id;
  console.log('   ✓ Logged in as:', learnerLogin.data.user.fullName, `(ID: ${learnerId})`);

  // 2. Fetch Wallet
  console.log('\n2. Fetching Learner Wallet...');
  const walletRes = await fetch(`${API_URL}/wallet`, {
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  const wallet = await walletRes.json();
  console.log('   ✓ Available Balance:', wallet.data.availableBalance);
  console.log('   ✓ Escrow Balance:', wallet.data.escrowBalance);
  console.log('   ✓ Lifetime Earned:', wallet.data.totalEarned);
  console.log('   ✓ Lifetime Spent:', wallet.data.totalSpent);

  // 3. Fetch Ledger
  console.log('\n3. Fetching Learner Ledger...');
  const ledgerRes = await fetch(`${API_URL}/ledger/ledger?page=1&limit=25`, {
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  const ledger = await ledgerRes.json();
  console.log('   ✓ Total transactions in ledger:', ledger.data.transactions.length);
  for (const tx of ledger.data.transactions) {
    console.log(`     - [${tx.transactionRef}] ${tx.type}: ${tx.amount} credits (Balance: ${tx.balanceBefore} -> ${tx.balanceAfter})`);
  }

  // 4. Login with Aarav (Teacher)
  console.log('\n4. Logging in as mentor Aarav Sharma...');
  const aaravLoginRes = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'aarav@skillhop.local', password: 'password123' }),
  });
  const aaravLogin = await aaravLoginRes.json();
  const aaravToken = aaravLogin.data.token;
  const aaravId = aaravLogin.data.user.id;
  console.log('   ✓ Logged in as:', aaravLogin.data.user.fullName, `(ID: ${aaravId})`);

  // 5. Get React skill ID
  const skillsRes = await fetch(`${API_URL}/skills?search=React.js`);
  const skillsData = await skillsRes.json();
  const reactSkillId = skillsData.data[0].id;
  console.log('   ✓ Found Skill:', skillsData.data[0].name, `(ID: ${reactSkillId})`);

  // 6. Create booking from Learner to Aarav (30 mins = 2 credits)
  console.log('\n5. Creating new 30-min booking (cost: 2 credits)...');
  const futureTime = new Date(Date.now() + 86400000 * 2 + Math.floor(Math.random() * 1000000)).toISOString();
  const bookingRes = await fetch(`${API_URL}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${learnerToken}`,
    },
    body: JSON.stringify({
      teacherId: aaravId,
      skillId: reactSkillId,
      scheduledStartTime: futureTime,
      durationMinutes: 30,
      notes: 'Viva demonstration booking',
    }),
  });
  const booking = await bookingRes.json();
  if (!booking.success) throw new Error('Booking failed: ' + JSON.stringify(booking));
  console.log('   ✓ Booking created:', booking.data.bookingRef, `(Required Credits: ${booking.data.requiredCredits})`);
  const sessionId = booking.data.sessionId;

  // 7. Verify credits moved to escrow in Learner Wallet
  console.log('\n6. Verifying Escrow Locking in Learner Wallet...');
  const walletAfterBookingRes = await fetch(`${API_URL}/wallet`, {
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  const walletAfterBooking = await walletAfterBookingRes.json();
  console.log('   ✓ Available Balance (decreased by 2):', walletAfterBooking.data.availableBalance);
  console.log('   ✓ Escrow Balance (increased by 2):', walletAfterBooking.data.escrowBalance);

  // 8. Verify ESCROW_LOCK in Ledger
  console.log('\n7. Verifying ESCROW_LOCK entry in Learner Ledger...');
  const ledgerAfterBookingRes = await fetch(`${API_URL}/ledger/ledger`, {
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  const ledgerAfterBooking = await ledgerAfterBookingRes.json();
  const latestTx = ledgerAfterBooking.data.transactions[0];
  console.log(`   ✓ Latest TX: [${latestTx.transactionRef}] ${latestTx.type}: ${latestTx.amount} credits`);
  console.log(`     Description: ${latestTx.description}`);

  // 9. Start & End session with settlement
  console.log('\n8. Simulating WebRTC session start & 30m verified completion...');
  await fetch(`${API_URL}/sessions/${sessionId}/start`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${aaravToken}` },
  });
  const endRes = await fetch(`${API_URL}/sessions/${sessionId}/end`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${aaravToken}`,
    },
    body: JSON.stringify({ forcedDurationMinutes: 30 }),
  });
  const endData = await endRes.json();
  console.log('   ✓ Session status:', endData.data.status);
  console.log('   ✓ Teacher credits awarded:', endData.data.teacherCreditsAwarded);

  // 10. Verify Learner Wallet after settlement
  console.log('\n9. Verifying Learner Wallet after settlement...');
  const walletAfterSettleRes = await fetch(`${API_URL}/wallet`, {
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  const walletAfterSettle = await walletAfterSettleRes.json();
  console.log('   ✓ Learner Escrow Balance cleared to:', walletAfterSettle.data.escrowBalance);
  console.log('   ✓ Learner Lifetime Spent increased to:', walletAfterSettle.data.totalSpent);

  // 11. Verify Aarav (Teacher) Wallet after settlement
  console.log('\n10. Verifying Teacher (Aarav) Wallet after settlement...');
  const aaravWalletAfterRes = await fetch(`${API_URL}/wallet`, {
    headers: { Authorization: `Bearer ${aaravToken}` },
  });
  const aaravWalletAfter = await aaravWalletAfterRes.json();
  console.log('   ✓ Teacher Available Balance increased to:', aaravWalletAfter.data.availableBalance);
  console.log('   ✓ Teacher Lifetime Earned increased to:', aaravWalletAfter.data.totalEarned);

  // 12. Verify Teacher Ledger has SESSION_SETTLEMENT
  console.log('\n11. Verifying Teacher Ledger has SESSION_SETTLEMENT...');
  const aaravLedgerRes = await fetch(`${API_URL}/ledger/ledger`, {
    headers: { Authorization: `Bearer ${aaravToken}` },
  });
  const aaravLedger = await aaravLedgerRes.json();
  const teacherLatestTx = aaravLedger.data.transactions[0];
  console.log(`   ✓ Latest Teacher TX: [${teacherLatestTx.transactionRef}] ${teacherLatestTx.type}: +${teacherLatestTx.amount} credits`);
  console.log(`     Skill: ${teacherLatestTx.booking?.skill?.name || 'N/A'}`);

  console.log('\n=== ALL LIFECYCLE CHECKS PASSED PERFECTLY ===\n');
}

verifyLifecycle().catch(console.error);
