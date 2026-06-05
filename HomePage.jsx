import { Box, Container, Tab, TabList, TabPanel, TabPanels, Tabs, Text } from "@chakra-ui/react"
import { SignIn } from "../components/Authentication/SignIn"
import { SignUp } from "../components/Authentication/SignUp"
export const Homepage = () => {
    return (
        <Container maxW="xl" centerContent>
            <Box p={3} bg="white" w="100%" m="40px 0 15px 0" borderRadius="lg" borderWidth="1px">
                <Text fontSize="4xl" fontFamily="Word sans" textAlign="center"> Your Private Space to Talk </Text>
            </Box>

            <Box bg="white" w="100%" p={4} borderRadius="lg" borderWidth="1px">
                <Tabs variant='soft-rounded' colorScheme='green'>
                    <TabList>
                        <Tab w="50%">Sign In</Tab>
                        <Tab w="50%">Sign Up</Tab>
                    </TabList>
                    <TabPanels>
                        <TabPanel>
                            <SignIn />
                        </TabPanel>
                        <TabPanel>
                           <SignUp />
                        </TabPanel>
                    </TabPanels>
                </Tabs>
            </Box>
        </Container>
    )
}