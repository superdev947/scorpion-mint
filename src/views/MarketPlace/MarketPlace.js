import React, { useEffect, useState } from 'react';
import { Box, FormControlLabel, Grid, Pagination, Button, Stack, TextField, MenuItem } from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { useTheme } from '@mui/material/styles';
import { makeStyles } from '@mui/styles';
import { formatUnits, parseUnits } from '@ethersproject/units';

import Main from 'layouts/Main';
import Container from 'components/Container';
import { NFTCard } from './components';
import { useDefaltContact } from 'utils/usecontract';
import { useWeb3React } from '@web3-react/core';
import { NETWORK, defaltChainId } from 'constants/index';
import IOSSwitch from 'components/IOSSwitch';
import Loading from 'components/Loading';

const useStyles = makeStyles({
  descriptionHeader: {
    borderStyle: 'solid',
    borderImage: 'linear-gradient(270deg,#050511 1%,#31CB9E  50%,rgba(255,239,160,0)) 100% 0 100% 0/1px 0 1px 0 stretch',
    display: 'flex',
    justifyContent: 'space-around',
    textAlign: 'center'
  },
  button_filter: {
    height: '4vh'
  },
  number_filter: {
    display: 'flex',
    alignItems: 'center',
  },
  select_filter: {
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  apply_button: {
    height: '4vh'
  },
  filter_box: {
    // width: '50%'
  },
  select_input: {
    width: '100%',
    maxWidth: '30%'
  },
  statefilter: {
    paddingRight: '15%'
  }
});

const MARKETPLACE = () => {
  const theme = useTheme();
  const classes = useStyles();
  const { active, chainId, account } = useWeb3React();
  const { dcontract } = useDefaltContact(chainId || defaltChainId);
  const [scorpion, setScorpion] = useState([]);
  const [totalScorpion, setTotalScorpion] = useState([]);
  const [isOwned, setIsOwned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sortvalue, setSortValue] = useState('number');
  const [sortfilter, setSortFilter] = useState(false);
  const [restfilter, setrestfilter] = useState(true);
  const [minvalue, setminValue] = useState('');
  const [maxvalue, setmaxValue] = useState('');
  const [tokenType, setTokenType] = useState('');
  const nativeCurrency = NETWORK[chainId || defaltChainId]?.nativeCurrency;
  const sort = [
    {
      value: 'number',
      label: 'Serial number',
    },
    {
      value: 'price',
      label: 'Price',
    }
  ];

  const changeFilter = (event) => {
    setSortValue(event.target.value);
  };

  const setType = (params) => {
    setTokenType(params);
    filterApply();
  };

  const changesort = async (e) => {
    setrestfilter(true);
    let state = e.target.value;
    let data = [];
    if (state == 'false') {
      if (sortvalue === 'number') {
        data = totalScorpion.sort((a, b) => b.tokenId - a.tokenId);
      }
      if (sortvalue === 'price') {
        data = totalScorpion.sort((a, b) => b.price - a.price);
      }
      setSortFilter(true);
    } else {
      if (sortvalue === 'number') {
        data = totalScorpion.sort((a, b) => a.tokenId - b.tokenId);
      }
      if (sortvalue === 'price') {
        data = totalScorpion.sort((a, b) => a.price - b.price);
      }
      setSortFilter(false);
    }
    if (tokenType) {
      setScorpion(data.filter(e => e.tokenType === tokenType));
    } else {
      setScorpion(data);
    }
  };

  const RestFilter = async () => {
    setrestfilter(false);
    await setScorpion(totalScorpion);
  };

  const filterApply = async () => {
    let max = String(maxvalue);
    let min = String(minvalue);
    let data = [];
    if (!min && !max) {
      if (tokenType) {
        setScorpion(totalScorpion.filter(e => e.tokenType === tokenType));
      } else {
        setScorpion(totalScorpion);
      }
    } else {
      data = totalScorpion.filter(e =>
        Number(e.price) <= parseUnits(max, nativeCurrency.decimals) &&
        Number(e.price) >= parseUnits(min, nativeCurrency.decimals)
      );
      console.log(data);
      if (tokenType) {
        setScorpion(data.filter(e => e.tokenType === tokenType));
      } else {
        setScorpion(data);
      }
    }
  };

  const getCollections = async () => {
    if (dcontract?.methods === undefined) return;
    setLoading(true);
    await setScorpion([]);
    await setTotalScorpion([]);
    const counter = await dcontract.methods.tokenCounter().call();
    for (let i = 1; i <= counter; i++) {
      const nft = await dcontract.methods.allTokens(i).call();
      await setScorpion(preState => [...preState, nft]);
      await setTotalScorpion(preState => [...preState, nft]);
    }
    setLoading(false);
  };

  const onOwned = () => {
    if (!isOwned) {
      setScorpion(totalScorpion.filter(e => e.currentOwner === account));
    } else {
      setScorpion(totalScorpion);
    }
    setIsOwned(!isOwned);
  };

  useEffect(() => {
    getCollections();
  }, [active]);

  const total = scorpion.reduce((sum, e) => Number(sum) + Number(e.price), 0);
  const highest = scorpion.reduce((e, a) => e = e > Number(a.price) ? e : Number(a.price), 0);
  const totalSupply = scorpion?.length;

  return (
    <Main>
      <Box
        position={'relative'}
        sx={{
          backgroundColor: theme.palette.alternate.main,
        }}
      >
        <Container>
          <Box className={classes.descriptionHeader}>
            <Box>
              <Box>Total supply</Box>
              <Box fontSize={30} fontWeight='bold'>{totalSupply}</Box>
            </Box>
            <Box>
              <Box>Total volume</Box>
              <Box fontSize={28} fontWeight='bold'>{formatUnits(total, nativeCurrency?.decimals)} {nativeCurrency?.symbol}</Box>
            </Box>
            <Box>
              <Box>Highest price</Box>
              <Box fontSize={30} fontWeight='bold'>{formatUnits(highest, nativeCurrency?.decimals)} {nativeCurrency?.symbol}</Box>
            </Box>
          </Box>
          {
            loading ?
              <Loading /> : (
                <Box m={2} ml={4} mr={4}>
                  <Box id='grade'>
                    Grade:
                  </Box>
                  <Box display='flex' justifyContent='space-between' alignItems='center' paddingBottom={2}>
                    <Stack className={classes.filter_box} direction='row' spacing={2} id='button-filter'>
                      <Button
                        onClick={() => setType('super founder')}
                        variant='outlined'
                        color='warning'
                        className={classes.button_filter}
                      >
                        Super founder
                      </Button>
                      <Button
                        onClick={() => setType('founder')}
                        variant='outlined'
                        color='error'
                        className={classes.button_filter}
                      >
                        Founder
                      </Button>
                      <Button
                        onClick={() => setType('rare')}
                        variant='outlined'
                        color='secondary'
                        className={classes.button_filter}
                      >
                        Rare
                      </Button>
                      <Button
                        onClick={() => setType('limited edition')}
                        variant='outlined'
                        color='success'
                        className={classes.button_filter}
                      >
                        Limited edition
                      </Button>
                    </Stack>
                    <FormControlLabel
                      id='label'
                      control={<IOSSwitch sx={{ m: 1 }} size='large' />}
                      onChange={() => onOwned()}
                      label='Owned'
                    />
                  </Box>
                  <Box display='flex' alignItems='center' id='input-filter'>
                    <Grid sm={12} md={12} xs={12}>
                      <Stack direction='row' spacing={2} className={classes.number_filter} id='unmber-filter'>
                        <Box component='span'>
                          Price range
                        </Box>
                        <TextField
                          label='min'
                          id='min'
                          size='small'
                          type='number'
                          value={minvalue}
                          variant='outlined'
                          sx={{
                            width: '5rem'
                          }}
                          inputProps={{
                            maxLength: 999999999999,
                            min: 0
                          }}
                          onChange={(e) => setminValue(e.target.value)}
                        />
                        <TextField
                          label='max'
                          id='max'
                          size='small'
                          type='number'
                          variant='outlined'
                          sx={{
                            width: '5rem'
                          }}
                          value={maxvalue}
                          inputProps={{
                            maxLength: 999999999999,
                            min: 0
                          }}
                          onChange={(e) => setmaxValue(e.target.value)}
                        />
                        <Button variant='contained' color='primary' size='small' className={classes.apply_button} disabled={!minvalue && !maxvalue} onClick={filterApply}>Apply</Button>
                      </Stack>
                    </Grid>
                    <Grid sm={12} md={12} xs={12}>
                      <Stack direction='row' spacing={2} className={classes.select_filter} id='select-filter'>
                        <Box component='span'>
                          Sort by
                        </Box>
                        <TextField
                          id='outlined-select-currency'
                          size='small'
                          select
                          label='Select'
                          className={classes.select_input}
                          value={sortvalue}
                          onChange={changeFilter}
                        >
                          {sort.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                              {option.label}
                            </MenuItem>
                          ))}
                        </TextField>
                        <Button
                          variant='text'
                          startIcon={sortfilter === true ? <ArrowDropDownIcon /> : <ArrowDropUpIcon />}
                          size='small'
                          className={classes.statefilter}
                          value={sortfilter}
                          onClick={(e) => changesort(e)}
                        >
                          {(sortfilter === true) ? 'High to low' : 'Low to high'}
                        </Button>
                        {restfilter === true ? <Button
                          variant='text'
                          endIcon={<RestartAltIcon />}
                          size='small'
                          value={sortfilter}
                          onClick={RestFilter}
                        >
                          Rest filters
                        </Button> : ''}
                      </Stack>
                    </Grid>

                  </Box>
                  <Grid container spacing={2} mt={1} mb={0}>
                    {scorpion.map((item, key) => (
                      <NFTCard key={key} item={item} currency={nativeCurrency} />
                    ))}
                  </Grid>
                  {
                    totalSupply > 8 &&
                    <Box display='flex' justifyContent='center' mt={3}>
                      <Pagination count={10} variant='outlined' size='large' color='primary' />
                    </Box>
                  }
                </Box>
              )
          }
        </Container>
      </Box>
    </Main>
  );
};

export default MARKETPLACE;
